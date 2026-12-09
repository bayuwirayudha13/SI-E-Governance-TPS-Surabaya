"""Tambahkan role Driver Pengangkut Sampah ke enum database.

Role ini memakai panel dan alur kerja Petugas TPS, tetapi penugasan TPS-nya
selebar kecamatan (boleh lintas kelurahan dalam kecamatan yang sama).

Jalankan sekali dari folder backend:
    python add_driver_pengangkut_role.py
"""

from sqlalchemy import text

from core.database import engine

USERS_ROLE_ENUM = (
    "'admin','petugas_pengangkut','petugas','petugas_kelurahan','driver',"
    "'driver_pengangkut','superadmin','petugas_tps'"
)
TOKEN_USER_TYPE_ENUM = (
    "'warga','admin','petugas','petugas_pengangkut','petugas_kelurahan',"
    "'petugas_tps','driver','driver_pengangkut','superadmin'"
)


def main() -> None:
    with engine.connect() as conn:
        conn.execute(
            text(
                f"ALTER TABLE users MODIFY role "
                f"ENUM({USERS_ROLE_ENUM}) NOT NULL DEFAULT 'petugas'"
            )
        )
        conn.execute(
            text(
                f"ALTER TABLE refresh_tokens MODIFY user_type "
                f"ENUM({TOKEN_USER_TYPE_ENUM}) NOT NULL"
            )
        )
        conn.execute(
            text(
                f"ALTER TABLE token_revocations MODIFY user_type "
                f"ENUM({TOKEN_USER_TYPE_ENUM}) NOT NULL"
            )
        )
        conn.commit()
    print("Role enum updated: driver_pengangkut added")


if __name__ == "__main__":
    main()
