"""Isi persentase kapasitas TPS dengan nilai acak.

Persentase "terisi" pada peta/dashboard TPS diambil dari laporan monitoring
terverifikasi terbaru (tps_monitoring_reports.persentase_kapasitas). Script ini
membuat/memperbarui satu laporan berstatus "Disetujui" per TPS aktif sehingga
semua TPS menampilkan persentase yang bervariasi.

Contoh pemakaian (dari folder backend):
    python seed_tps_fill_percentage.py
    python seed_tps_fill_percentage.py --min 10 --max 90
    python seed_tps_fill_percentage.py --include-inactive
    python seed_tps_fill_percentage.py --dry-run
"""

import argparse
import random
from datetime import datetime

from sqlalchemy.orm import Session

from core.database import SessionLocal
from core.timezone import WIB
from models.petugas_tps_assignment import PetugasTPSAssignment
from models.tps import TPS
from models.tps_kelurahan import TPSKelurahan  # noqa: F401 (registrasi mapper)
from models.tps_monitoring_report import TPSMonitoringReport
from models.users import User
from models.wilayah import Kelurahan  # noqa: F401 (registrasi mapper)

SEED_MARKER = "[SEED]"
SEED_NOTE = f"{SEED_MARKER} Persentase kapasitas simulasi acak"


def status_kapasitas(persentase: float) -> str:
    if persentase <= 60:
        return "Aman"
    if persentase < 80:
        return "Waspada"
    return "Kritis"


def pilih_petugas(db: Session) -> int:
    """Petugas fallback untuk laporan simulasi (FK petugas_id wajib terisi)."""
    petugas = (
        db.query(User)
        .filter(User.role == "petugas_tps", User.is_active.is_(True))
        .order_by(User.id)
        .first()
    )
    if petugas:
        return petugas.id

    user = db.query(User).order_by(User.id).first()
    if not user:
        raise SystemExit(
            "Tidak ada user di database. Buat minimal satu user sebelum menjalankan script."
        )
    return user.id


def pilih_verifikator(db: Session):
    """Admin/superadmin yang dianggap memverifikasi laporan simulasi."""
    verifikator = (
        db.query(User)
        .filter(User.role.in_(("admin", "superadmin")), User.is_active.is_(True))
        .order_by(User.id)
        .first()
    )
    return verifikator.id if verifikator else None


def hitung_volume(daya_tampung, persentase: float) -> float:
    if daya_tampung is not None and float(daya_tampung) > 0:
        return round(float(daya_tampung) * persentase / 100.0, 2)
    # TPS tanpa daya tampung: volume wajar acak agar kolom NOT NULL tetap terisi.
    return round(random.uniform(0.5, 5.0), 2)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Isi persentase kapasitas TPS secara acak ke database."
    )
    parser.add_argument("--min", type=float, default=5.0, help="Persentase minimum (default: 5)")
    parser.add_argument("--max", type=float, default=98.0, help="Persentase maksimum (default: 98)")
    parser.add_argument(
        "--include-inactive",
        action="store_true",
        help="Ikut isi TPS berstatus 'Tidak Aktif' (default hanya TPS Aktif)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Tampilkan rencana perubahan tanpa menyimpan ke database",
    )
    parser.add_argument("--seed", type=int, help="Seed acak agar hasil bisa diulang")
    args = parser.parse_args()

    if not 0 <= args.min <= args.max <= 100:
        raise SystemExit("Nilai --min/--max harus 0 <= min <= max <= 100")

    if args.seed is not None:
        random.seed(args.seed)

    db = SessionLocal()
    try:
        query = db.query(TPS)
        if not args.include_inactive:
            query = query.filter(TPS.status == "Aktif")
        tps_list = query.order_by(TPS.id).all()

        if not tps_list:
            raise SystemExit("Tidak ada data TPS yang bisa diisi.")

        fallback_petugas_id = pilih_petugas(db)
        verifikator_id = pilih_verifikator(db)

        assignment_map = {
            row.tps_id: row.user_id
            for row in db.query(PetugasTPSAssignment).all()
        }

        # Laporan hasil seed sebelumnya -> diperbarui, bukan ditambah terus.
        seed_reports = {
            report.tps_id: report
            for report in (
                db.query(TPSMonitoringReport)
                .filter(TPSMonitoringReport.catatan_kondisi.like(f"{SEED_MARKER}%"))
                .order_by(TPSMonitoringReport.id)
                .all()
            )
        }

        now = datetime.now(WIB).replace(tzinfo=None)
        ringkasan = {"Aman": 0, "Waspada": 0, "Kritis": 0}
        dibuat = 0
        diperbarui = 0

        for tps in tps_list:
            persentase = round(random.uniform(args.min, args.max), 2)
            volume = hitung_volume(tps.daya_tampung_m3, persentase)
            petugas_id = assignment_map.get(tps.id, fallback_petugas_id)

            report = seed_reports.get(tps.id)
            if args.dry_run:
                print(
                    f"[DRY-RUN] {tps.id:>3} | {tps.nama[:40]:<40} | "
                    f"{persentase:6.2f}% | {status_kapasitas(persentase)}"
                )
            elif report is None:
                report = TPSMonitoringReport(
                    petugas_id=petugas_id,
                    tps_id=tps.id,
                    volume_aktual_m3=volume,
                    persentase_kapasitas=persentase,
                    catatan_kondisi=SEED_NOTE,
                    waktu_monitoring=now,
                    status_verifikasi="Disetujui",
                    diverifikasi_oleh=verifikator_id,
                    waktu_verifikasi=now,
                )
                db.add(report)
                dibuat += 1
            else:
                report.petugas_id = petugas_id
                report.volume_aktual_m3 = volume
                report.persentase_kapasitas = persentase
                report.catatan_kondisi = SEED_NOTE
                report.waktu_monitoring = now
                report.status_verifikasi = "Disetujui"
                report.diverifikasi_oleh = verifikator_id
                report.waktu_verifikasi = now
                report.alasan_penolakan = None
                diperbarui += 1

            ringkasan[status_kapasitas(persentase)] += 1

        if args.dry_run:
            print(f"\nTotal TPS yang akan diisi: {len(tps_list)} (dry-run, tidak disimpan)")
        else:
            db.commit()
            print(
                f"Selesai: {dibuat} laporan dibuat, {diperbarui} laporan diperbarui "
                f"dari {len(tps_list)} TPS."
            )

        print(
            "Distribusi status kapasitas: "
            f"Aman={ringkasan['Aman']}, Waspada={ringkasan['Waspada']}, Kritis={ringkasan['Kritis']}"
        )
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
