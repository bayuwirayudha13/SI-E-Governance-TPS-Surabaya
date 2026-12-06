from sqlalchemy import select
from sqlalchemy.orm import Session
from models.tps import TPS
from models.tps_monitoring_report import TPSMonitoringReport
from schemas.tps_schema import TPSCreate, TPSUpdate
from typing import List

def get_all_tps(db: Session, skip: int = 0, limit: int = 100) -> List[TPS]:
    """Get all TPS dengan pagination"""
    return db.query(TPS).offset(skip).limit(limit).all()

def get_tps_by_id(db: Session, tps_id: int) -> TPS:
    """Get TPS by ID"""
    return db.query(TPS).filter(TPS.id == tps_id).first()

def get_tps_by_kecamatan(db: Session, kecamatan: str) -> List[TPS]:
    """Get TPS by kecamatan"""
    return db.query(TPS).filter(TPS.kecamatan == kecamatan).all()

def get_tps_by_status(db: Session, status: str) -> List[TPS]:
    """Get TPS by status"""
    return db.query(TPS).filter(TPS.status == status).all()

def create_tps(db: Session, tps_data: TPSCreate) -> TPS:
    """Create new TPS"""
    db_tps = TPS(**tps_data.dict())
    db.add(db_tps)
    db.commit()
    db.refresh(db_tps)
    return db_tps

def update_tps(db: Session, tps_id: int, tps_data: TPSUpdate) -> TPS:
    """Update TPS"""
    db_tps = db.query(TPS).filter(TPS.id == tps_id).first()
    if not db_tps:
        return None
    
    update_data = tps_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_tps, field, value)
    
    db.commit()
    db.refresh(db_tps)
    return db_tps

def delete_tps(db: Session, tps_id: int) -> bool:
    """Delete TPS"""
    db_tps = db.query(TPS).filter(TPS.id == tps_id).first()
    if not db_tps:
        return False
    
    db.delete(db_tps)
    db.commit()
    return True

def get_active_public_tps(db: Session) -> List[TPS]:
    """Get all active TPS for public display, including TPS without coordinates."""
    return db.query(TPS).filter(
        TPS.status == 'Aktif'
    ).all()


def get_active_public_tps_with_coords(db: Session) -> List[dict]:
    """Get all active TPS with coordinates and latest approved fill level."""
    latest_approved_report_id = (
        select(TPSMonitoringReport.id)
        .where(
            TPSMonitoringReport.tps_id == TPS.id,
            TPSMonitoringReport.status_verifikasi == "Disetujui",
        )
        .order_by(
            TPSMonitoringReport.waktu_monitoring.desc(),
            TPSMonitoringReport.id.desc(),
        )
        .limit(1)
        .correlate(TPS)
        .scalar_subquery()
    )
    tps_rows = (
        db.query(TPS, TPSMonitoringReport)
        .outerjoin(
            TPSMonitoringReport,
            TPSMonitoringReport.id == latest_approved_report_id,
        )
        .filter(TPS.status == "Aktif")
        .order_by(TPS.nama)
        .all()
    )

    result = []
    for tps, report in tps_rows:
        percentage = float(report.persentase_kapasitas) if report else None
        remaining_percentage = (
            round(max(0.0, 100.0 - percentage), 2)
            if percentage is not None
            else None
        )
        capacity_status = None
        if percentage is not None:
            capacity_status = (
                "Aman" if percentage <= 60
                else "Waspada" if percentage < 80
                else "Kritis"
            )

        result.append({
            "id": tps.id,
            "nama": tps.nama,
            "nama_lama": tps.nama_lama,
            "lokasi": tps.lokasi,
            "kecamatan": tps.kecamatan,
            "wilayah_kota": tps.wilayah_kota,
            "latitude": str(tps.latitude) if tps.latitude else None,
            "longitude": str(tps.longitude) if tps.longitude else None,
            "jenis_tps": tps.jenis_tps,
            "jumlah_container": tps.jumlah_container,
            "daya_tampung_m3": str(tps.daya_tampung_m3) if tps.daya_tampung_m3 else None,
            "status": tps.status,
            "sumber_data": tps.sumber_data,
            "tanggal_update": tps.tanggal_update,
            "catatan": tps.catatan,
            "persentase_kapasitas": percentage,
            "persentase_tersisa": remaining_percentage,
            "volume_aktual_m3": float(report.volume_aktual_m3) if report else None,
            "status_kapasitas": capacity_status,
            "waktu_monitoring_terakhir": report.waktu_monitoring if report else None,
            "ada_monitoring_terverifikasi": report is not None,
        })
    return result
