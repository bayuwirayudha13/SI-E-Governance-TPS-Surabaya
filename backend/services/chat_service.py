"""Helper bersama untuk menyimpan dan menyiarkan pesan chat.

Digunakan oleh endpoint REST maupun WebSocket agar perilaku simpan pesan,
balasan bot, dan broadcast selalu konsisten.
"""

import logging
from typing import Optional

from sqlalchemy.orm import Session

from core.timezone import get_wib_now
from models.chat import ChatConversation, ChatMessage
from models.warga import Warga

logger = logging.getLogger(__name__)

BOT_SENDER_ID = 1
BOT_SENDER_NAME = "SI-PETASAN Bot"


def serialize_message(message: ChatMessage) -> dict:
    timestamp = message.timestamp or get_wib_now()
    return {
        "id": message.id,
        "conversation_id": message.conversation_id,
        "sender_id": message.sender_id,
        "sender_role": message.sender_role,
        "sender_name": message.sender_name,
        "message": message.message,
        "timestamp": timestamp.isoformat(),
    }


def save_message(
    db: Session,
    conversation: ChatConversation,
    sender: dict,
    text: str,
) -> ChatMessage:
    """Simpan pesan dari pengirim yang sudah terautentikasi."""
    now = get_wib_now()
    message = ChatMessage(
        conversation_id=conversation.id,
        sender_id=sender["id"],
        sender_role=sender["role"],
        sender_name=sender["name"],
        message=text,
        timestamp=now,
    )
    db.add(message)
    conversation.updated_at = now

    if sender["role"] in ("admin", "superadmin") and not conversation.first_admin_response_sent:
        conversation.first_admin_response_sent = True

    db.commit()
    db.refresh(message)
    return message


def create_bot_reply(
    db: Session,
    conversation: ChatConversation,
    text: str,
) -> Optional[ChatMessage]:
    """Buat balasan bot untuk pesan warga (jika ada maksud yang cocok)."""
    warga = db.query(Warga).filter(Warga.id == conversation.warga_id).first()
    if not warga:
        return None

    try:
        from services.chatbot_service import generate_bot_reply

        reply_text = generate_bot_reply(db, warga, conversation, text)
    except Exception as exc:  # pragma: no cover - defensif
        logger.error("Gagal membuat balasan bot: %s", exc)
        return None

    if not reply_text:
        return None

    now = get_wib_now()
    reply = ChatMessage(
        conversation_id=conversation.id,
        sender_id=BOT_SENDER_ID,
        sender_role="admin",
        sender_name=BOT_SENDER_NAME,
        message=reply_text,
        timestamp=now,
    )
    db.add(reply)
    conversation.updated_at = now
    db.commit()
    db.refresh(reply)
    return reply


async def broadcast_messages(conversation_id: int, messages) -> None:
    """Siarkan pesan ke seluruh klien yang terhubung pada percakapan."""
    from services.chat_manager import manager

    for message in messages:
        if not message:
            continue
        await manager.send_to_conversation(
            conversation_id,
            {"type": "message", "data": serialize_message(message)},
        )
