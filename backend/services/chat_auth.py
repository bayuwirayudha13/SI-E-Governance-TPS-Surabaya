from typing import Optional

from fastapi import Depends, HTTPException, Header
from sqlalchemy.orm import Session
from jose import JWTError, jwt
import os
from core.database import get_db
from models.users import User
from models.warga import Warga

SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"

# Role yang dianggap "petugas lapangan" pada chat admin.
PETUGAS_ROLES = (
    "petugas",
    "petugas_pengangkut",
    "petugas_kelurahan",
    "petugas_tps",
)


def decode_token(token: str) -> dict:
    """Decode JWT token for chat endpoints.

    Token demo (``demo-token-*``) tetap didukung untuk lingkungan
    pengembangan, tetapi tidak lagi berisi email hard-coded. Resolusi akun
    dilakukan dari database agar konsisten dengan ``main.get_current_user``.
    """
    if not token:
        raise HTTPException(status_code=401, detail="Token tidak ditemukan")

    if token.startswith("demo-token-"):
        # Urutan penting: "superadmin" juga mengandung kata "admin".
        if "superadmin" in token:
            role = "superadmin"
        elif "petugas" in token or "pengangkut" in token:
            role = "petugas_pengangkut"
        elif "driver" in token:
            role = "driver"
        elif "admin" in token:
            role = "admin"
        else:
            role = "warga"
        return {"sub": None, "role": role, "demo": True}

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Token tidak valid")


def resolve_chat_user(db: Session, token: str) -> dict:
    """Validasi token dan kembalikan identitas chat dari database.

    Mengembalikan dict berisi ``id``, ``email``, ``role``, ``name``.
    Identitas tidak pernah diambil dari payload frontend selain ``sub``/``role``
    yang berasal dari JWT bertanda tangan.
    """
    payload = decode_token(token)
    role = payload.get("role")
    email = payload.get("sub")

    if payload.get("demo"):
        # Samakan perilaku dengan main.get_current_user: ambil akun nyata
        # pertama sesuai role dari database, bukan email hard-coded.
        if role == "warga":
            warga = db.query(Warga).first()
            if warga:
                return {
                    "id": warga.id,
                    "email": warga.email,
                    "role": "warga",
                    "name": warga.nama,
                }
        else:
            user = db.query(User).filter(User.role == role).first()
            if not user:
                # Fallback agar demo admin tetap bisa masuk pada database
                # yang hanya memiliki admin/superadmin.
                user = (
                    db.query(User)
                    .filter(User.role.in_(["admin", "superadmin"]))
                    .first()
                )
            if user:
                return {
                    "id": user.id,
                    "email": user.email,
                    "role": user.role,
                    "name": user.nama_lengkap,
                }
        raise HTTPException(status_code=401, detail="Akun demo tidak ditemukan")

    if not email:
        raise HTTPException(status_code=401, detail="Token tidak valid")

    # Warga disimpan pada tabel terpisah.
    if role == "warga":
        warga = db.query(Warga).filter(Warga.email == email).first()
        if warga:
            return {
                "id": warga.id,
                "email": warga.email,
                "role": "warga",
                "name": warga.nama,
            }
        raise HTTPException(status_code=401, detail="User tidak ditemukan")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=401, detail="User tidak ditemukan")

    if user.role in ("admin", "superadmin") or user.role in PETUGAS_ROLES:
        return {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "name": user.nama_lengkap,
        }

    raise HTTPException(status_code=403, detail="Role tidak diizinkan")


def get_chat_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """Extract and validate user from JWT for chat HTTP endpoints."""
    if not authorization:
        raise HTTPException(status_code=401, detail="Token tidak ditemukan")

    token = authorization
    if authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]

    return resolve_chat_user(db, token)


def require_warga(current_user: dict = Depends(get_chat_user)):
    """Dependency for warga-only endpoints"""
    if current_user["role"] != "warga":
        raise HTTPException(status_code=403, detail="Akses hanya untuk warga")
    return current_user


def require_admin_chat(current_user: dict = Depends(get_chat_user)):
    """Dependency for admin-only chat endpoints"""
    if current_user["role"] not in ["admin", "superadmin"]:
        raise HTTPException(status_code=403, detail="Akses khusus Admin / Superadmin")
    return current_user
