import json
import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, HTTPException
from core.database import SessionLocal
from models.chat import ChatConversation
from services.chat_manager import manager
from services.chat_auth import resolve_chat_user
from services.chat_service import (
    broadcast_messages,
    create_bot_reply,
    save_message,
)

logger = logging.getLogger(__name__)

router = APIRouter()

MAX_MESSAGE_LENGTH = 2000


async def _safe_send(websocket: WebSocket, payload: dict) -> None:
    try:
        await websocket.send_json(payload)
    except Exception:
        pass


async def _reject(websocket: WebSocket, message: str, reason: str) -> None:
    await _safe_send(websocket, {"type": "error", "message": message})
    try:
        await websocket.close(code=1008, reason=reason)
    except Exception:
        pass


@router.websocket("/ws/chat/{conversation_id}")
async def websocket_chat_endpoint(
    websocket: WebSocket,
    conversation_id: int,
    token: str = Query(...),
):
    """WebSocket realtime chat untuk warga dan admin.

    Token dikirim lewat query parameter karena keterbatasan API WebSocket
    browser. Token tetap divalidasi secara ketat dan tidak pernah dicatat ke log.
    """
    await websocket.accept()

    # ==== Autentikasi & validasi akses percakapan ====
    db = SessionLocal()
    try:
        user = resolve_chat_user(db, token)
        conv = (
            db.query(ChatConversation)
            .filter(ChatConversation.id == conversation_id)
            .first()
        )
        if not conv:
            await _reject(websocket, "Percakapan tidak ditemukan", "Conversation not found")
            return
        if user["role"] == "warga" and conv.warga_id != user["id"]:
            await _reject(websocket, "Akses ditolak", "Access denied")
            return
        if user["role"] not in ("warga", "admin", "superadmin"):
            await _reject(websocket, "Role tidak diizinkan", "Invalid role")
            return
    except HTTPException as exc:
        await _reject(
            websocket,
            exc.detail if isinstance(exc.detail, str) else "Autentikasi gagal",
            "Authentication failed",
        )
        return
    except Exception as exc:  # pragma: no cover - defensif
        logger.error("WebSocket auth error: %s", exc)
        await _reject(websocket, "Autentikasi gagal", "Authentication failed")
        return
    finally:
        db.close()

    await manager.connect(websocket, conversation_id, user)
    await manager.send_personal(
        websocket,
        {
            "type": "connected",
            "data": {"conversation_id": conversation_id, "user": user},
        },
    )

    try:
        while True:
            raw = await websocket.receive_text()

            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                await _safe_send(
                    websocket,
                    {"type": "error", "message": "Format pesan tidak valid"},
                )
                continue

            message_type = payload.get("type")

            # Heartbeat agar koneksi tidak diputus proxy.
            if message_type == "ping":
                await _safe_send(websocket, {"type": "pong"})
                continue

            if message_type != "message":
                await _safe_send(
                    websocket,
                    {"type": "error", "message": "Tipe pesan tidak dikenal"},
                )
                continue

            text = (payload.get("message") or "").strip()
            if not text:
                await _safe_send(
                    websocket,
                    {"type": "error", "message": "Pesan tidak boleh kosong"},
                )
                continue
            if len(text) > MAX_MESSAGE_LENGTH:
                await _safe_send(
                    websocket,
                    {
                        "type": "error",
                        "message": f"Pesan maksimal {MAX_MESSAGE_LENGTH} karakter",
                    },
                )
                continue

            # Session pendek per pesan agar koneksi DB tidak menggantung
            # selama WebSocket terbuka.
            message_db = SessionLocal()
            try:
                conv = (
                    message_db.query(ChatConversation)
                    .filter(ChatConversation.id == conversation_id)
                    .first()
                )
                if not conv:
                    await _safe_send(
                        websocket,
                        {"type": "error", "message": "Percakapan tidak ditemukan"},
                    )
                    continue
                if user["role"] == "warga" and conv.warga_id != user["id"]:
                    await _safe_send(
                        websocket, {"type": "error", "message": "Akses ditolak"}
                    )
                    continue

                saved = save_message(message_db, conv, user, text)
                bot_reply = None
                if user["role"] == "warga":
                    bot_reply = create_bot_reply(message_db, conv, text)

                await broadcast_messages(conversation_id, [saved, bot_reply])
            except Exception as exc:  # pragma: no cover - defensif
                logger.error("Error processing message: %s", exc)
                message_db.rollback()
                await _safe_send(
                    websocket,
                    {"type": "error", "message": "Gagal mengirim pesan"},
                )
            finally:
                message_db.close()

    except WebSocketDisconnect:
        pass
    except Exception as exc:  # pragma: no cover - defensif
        logger.error("WebSocket error: %s", exc)
    finally:
        manager.disconnect(websocket, conversation_id)
