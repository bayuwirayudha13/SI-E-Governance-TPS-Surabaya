#!/usr/bin/env python3
"""
Safe migration to add reporter identity columns (nama_pelapor, no_hp_pelapor)
to the laporan_warga table. Does NOT drop existing data.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import text

from core.database import engine


def migrate():
    with engine.connect() as conn:
        result = conn.execute(
            text(
                "SHOW COLUMNS FROM laporan_warga "
                "WHERE Field IN ('nama_pelapor', 'no_hp_pelapor')"
            )
        )
        existing = {row[0] for row in result}

        migrations = []

        if "nama_pelapor" not in existing:
            migrations.append(
                "ALTER TABLE laporan_warga ADD COLUMN nama_pelapor VARCHAR(150) NULL DEFAULT NULL AFTER warga_id"
            )

        if "no_hp_pelapor" not in existing:
            migrations.append(
                "ALTER TABLE laporan_warga ADD COLUMN no_hp_pelapor VARCHAR(30) NULL DEFAULT NULL AFTER nama_pelapor"
            )

        for sql in migrations:
            try:
                conn.execute(text(sql))
                print(f"[OK] {sql[:70]}...")
            except Exception as e:
                print(f"[ERROR] {sql[:70]}... → {e}")

        conn.commit()
        print("\n[OK] Migration complete")


if __name__ == "__main__":
    migrate()
