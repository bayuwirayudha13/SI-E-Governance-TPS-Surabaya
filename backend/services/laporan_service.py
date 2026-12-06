from sqlalchemy.orm import Session, joinedload
from models.laporan import LaporanWarga
from models.tps import TPS
from schemas.laporan_schema import LaporanCreate, LaporanUpdate
from datetime import datetime
from typing import List, Optional

def create_laporan(db: Session, laporan_data: LaporanCreate) -> LaporanWarga:
    db_laporan = LaporanWarga(
        **laporan_data.dict(),
        tanggal_lapor=datetime.now()
    )
    db.add(db_laporan)
    db.commit()
    db.refresh(db_laporan)
    
    # Reload with relation
    res = db.query(LaporanWarga).filter(LaporanWarga.id == db_laporan.id).first()
    if res and res.tps:
        res.tps_nama = res.tps.nama
    return res

def get_laporan_by_id(db: Session, laporan_id: int) -> Optional[LaporanWarga]:
    res = db.query(LaporanWarga).filter(LaporanWarga.id == laporan_id).first()
    if res and res.tps:
        res.tps_nama = res.tps.nama
    return res

def get_all_laporan(db: Session, skip: int = 0, limit: int = 100) -> List[LaporanWarga]:
    laporan_list = db.query(LaporanWarga).order_by(LaporanWarga.tanggal_lapor.desc()).offset(skip).limit(limit).all()
    for l in laporan_list:
        if l.tps:
            l.tps_nama = l.tps.nama
        else:
            l.tps_nama = "Unknown TPS"
    return laporan_list

def get_laporan_by_tps(db: Session, tps_id: int) -> List[LaporanWarga]:
    laporan_list = db.query(LaporanWarga).filter(LaporanWarga.tps_id == tps_id).all()
    for l in laporan_list:
        if l.tps:
            l.tps_nama = l.tps.nama
    return laporan_list

def get_laporan_by_warga(db: Session, warga_id: int) -> List[LaporanWarga]:
    laporan_list = db.query(LaporanWarga).filter(LaporanWarga.warga_id == warga_id).all()
    for l in laporan_list:
        if l.tps:
            l.tps_nama = l.tps.nama
    return laporan_list

def _normalize_phone(value: Optional[str]) -> str:
    digits = "".join(ch for ch in (value or "") if ch.isdigit())
    if digits.startswith("62"):
        digits = "0" + digits[2:]
    return digits

def get_laporan_by_no_hp(db: Session, no_hp: str) -> List[LaporanWarga]:
    """Cari laporan berdasarkan nomor HP pelapor (format 08xx / 62xx / +62xx disamakan)."""
    target = _normalize_phone(no_hp)
    if not target:
        return []

    rows = (
        db.query(LaporanWarga)
        .filter(LaporanWarga.no_hp_pelapor.isnot(None))
        .order_by(LaporanWarga.tanggal_lapor.desc())
        .all()
    )

    result = [l for l in rows if _normalize_phone(l.no_hp_pelapor) == target]
    for l in result:
        l.tps_nama = l.tps.nama if l.tps else "Unknown TPS"
    return result

def update_status_laporan(db: Session, laporan_id: int, status_data: LaporanUpdate, admin_id: Optional[int] = None) -> Optional[LaporanWarga]:
    db_laporan = get_laporan_by_id(db, laporan_id)
    if not db_laporan:
        return None
    
    if status_data.status_tindak_lanjut:
        db_laporan.status_tindak_lanjut = status_data.status_tindak_lanjut
    if status_data.catatan_admin:
        db_laporan.catatan_admin = status_data.catatan_admin
    if admin_id:
        db_laporan.ditindaklanjuti_oleh = admin_id
         
    db.commit()
    db.refresh(db_laporan)
    
    # Repopulate tps_nama
    if db_laporan.tps:
        db_laporan.tps_nama = db_laporan.tps.nama
    else:
        db_laporan.tps_nama = "Unknown TPS"
    
    return db_laporan
