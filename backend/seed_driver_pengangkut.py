"""Seed akun demo Petugas Driver Pengangkut Sampah.

Role ``driver_pengangkut`` memakai panel Petugas TPS, tetapi cakupan TPS-nya
selebar kecamatan. Skrip ini membuat satu akun demo beserta penugasan TPS di
satu kecamatan yang datanya lengkap (punya koordinat).

Jalankan sekali dari folder backend:
    python seed_driver_pengangkut.py
"""

from datetime import time

from sqlalchemy import func

from core.database import SessionLocal
from core.security import pwd_context
from models.jadwal import JadwalPengambilan, TipeJadwal
from models.petugas_tps_assignment import PetugasTPSAssignment
from models.tps import TPS
from models.tps_kelurahan import TPSKelurahan  # noqa: F401 - daftarkan relasi TPS
from models.wilayah import Kelurahan  # noqa: F401 - daftarkan relasi wilayah
from models.users import User

DEMO_EMAIL = "driver.pengangkut@sipetasan.com"
DEMO_USERNAME = "driver.pengangkut"
DEMO_PASSWORD = "driverpengangkut123"
DEMO_NAME = "Supardi (Driver Pengangkut Sampah)"


def pilih_kecamatan_demo(db):
    """Pilih kecamatan dengan TPS aktif berkoordinat paling banyak."""
    row = (
        db.query(TPS.kecamatan, func.count(TPS.id).label("jumlah"))
        .filter(
            TPS.status == "Aktif",
            TPS.latitude.isnot(None),
            TPS.longitude.isnot(None),
        )
        .group_by(TPS.kecamatan)
        .order_by(func.count(TPS.id).desc(), TPS.kecamatan.asc())
        .first()
    )
    if not row:
        raise RuntimeError(
            "Tidak ada TPS aktif dengan koordinat. Lengkapi data TPS terlebih dahulu."
        )
    return row[0]


def seed_jadwal_demo(db, kecamatan, tps_list):
    """Tambahkan jadwal demo agar tab Jadwal Tugas tidak kosong."""
    jadwal_demo = [
        {
            "hari": "Senin",
            "waktu_mulai": time(7, 0),
            "waktu_selesai": time(9, 0),
            "area": f"Rute utara Kec. {kecamatan}",
            "tps_id": tps_list[0].id,
        },
        {
            "hari": "Rabu",
            "waktu_mulai": time(7, 0),
            "waktu_selesai": time(9, 30),
            "area": f"Rute tengah Kec. {kecamatan}",
            "tps_id": tps_list[min(1, len(tps_list) - 1)].id,
        },
        {
            "hari": "Jumat",
            "waktu_mulai": time(7, 30),
            "waktu_selesai": time(10, 0),
            "area": f"Rute selatan Kec. {kecamatan}",
            "tps_id": tps_list[min(2, len(tps_list) - 1)].id,
        },
    ]

    created = 0
    for data in jadwal_demo:
        exists = (
            db.query(JadwalPengambilan.id)
            .filter(
                JadwalPengambilan.kecamatan == kecamatan,
                JadwalPengambilan.hari == data["hari"],
                JadwalPengambilan.area == data["area"],
            )
            .first()
        )
        if exists:
            continue
        db.add(
            JadwalPengambilan(
                hari=data["hari"],
                waktu_mulai=data["waktu_mulai"],
                waktu_selesai=data["waktu_selesai"],
                area=data["area"],
                petugas=DEMO_NAME,
                tipe=TipeJadwal.RUTIN,
                tps_id=data["tps_id"],
                kecamatan=kecamatan,
                kelurahan=None,
                petugas_id=None,
            )
        )
        created += 1
    return created


def main():
    db = SessionLocal()
    try:
        kecamatan = pilih_kecamatan_demo(db)
        tps_list = (
            db.query(TPS)
            .filter(
                TPS.status == "Aktif",
                TPS.latitude.isnot(None),
                TPS.longitude.isnot(None),
                TPS.kecamatan == kecamatan,
            )
            .order_by(TPS.nama)
            .all()
        )
        if not tps_list:
            raise RuntimeError(f"Tidak ada TPS aktif berkoordinat di {kecamatan}.")

        user = db.query(User).filter(User.email == DEMO_EMAIL).first()
        if user is None:
            username = DEMO_USERNAME
            if db.query(User.id).filter(User.username == username).first():
                username = f"{DEMO_USERNAME}_demo"
            user = User(
                username=username,
                email=DEMO_EMAIL,
                hashed_password=pwd_context.hash(DEMO_PASSWORD),
                nama_lengkap=DEMO_NAME,
                role="driver_pengangkut",
                is_active=True,
                wilayah_kecamatan=kecamatan,
                wilayah_kelurahan=None,
                wilayah_kota="Surabaya",
            )
            db.add(user)
            db.flush()
            print(f"Dibuat: {DEMO_EMAIL}")
        else:
            user.role = "driver_pengangkut"
            user.nama_lengkap = DEMO_NAME
            user.hashed_password = pwd_context.hash(DEMO_PASSWORD)
            user.is_active = True
            user.wilayah_kecamatan = kecamatan
            user.wilayah_kelurahan = None
            user.wilayah_kota = "Surabaya"
            print(f"Diperbarui: {DEMO_EMAIL}")

        # Ganti penugasan lama dengan seluruh TPS demo di kecamatan tersebut.
        db.query(PetugasTPSAssignment).filter(
            PetugasTPSAssignment.user_id == user.id
        ).delete(synchronize_session=False)
        db.add_all(
            PetugasTPSAssignment(user_id=user.id, tps_id=tps.id)
            for tps in tps_list
        )
        jadwal_baru = seed_jadwal_demo(db, kecamatan, tps_list)

        db.commit()

        print("\nAkun demo Driver Pengangkut siap dipakai:")
        print(f"  Email    : {DEMO_EMAIL}")
        print(f"  Password : {DEMO_PASSWORD}")
        print(f"  Role     : driver_pengangkut")
        print(f"  Wilayah  : Kecamatan {kecamatan}")
        print(f"  TPS      : {len(tps_list)} TPS")
        print(f"  Jadwal   : {jadwal_baru} jadwal demo baru")
        for tps in tps_list:
            print(f"    - [{tps.id}] {tps.nama}")
    except Exception as exc:
        db.rollback()
        print(f"Gagal membuat akun demo: {exc}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
