from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from core.database import get_db
from schemas.wilayah_schema import KecamatanResponse, KelurahanResponse
from services.wilayah_service import (
    get_all_kecamatan,
    get_all_kelurahan,
    get_kelurahan_by_id,
    get_kecamatan_by_id,
    get_wilayah_kota_list,
)
from services.alamat_service import (
    cari_alamat_online,
    tersedia as alamat_online_tersedia,
)

router = APIRouter(prefix="/wilayah", tags=["Wilayah"])

@router.get("/kecamatan", response_model=List[KecamatanResponse])
def list_kecamatan(
    search: Optional[str] = Query(None, description="Search kecamatan"),
    db: Session = Depends(get_db),
):
    """List semua kecamatan untuk filter dropdown, support search"""
    return get_all_kecamatan(db, search=search)

@router.get("/kelurahan", response_model=List[KelurahanResponse])
def list_kelurahan(
    kecamatan: Optional[str] = Query(None, description="Filter by nama kecamatan"),
    search: Optional[str] = Query(None, description="Search kelurahan"),
    db: Session = Depends(get_db),
):
    """List kelurahan, bisa filter by kecamatan dan search"""
    return get_all_kelurahan(db, kecamatan=kecamatan, search=search)

@router.get("/kelurahan/{kelurahan_id}", response_model=KelurahanResponse)
def detail_kelurahan(kelurahan_id: int, db: Session = Depends(get_db)):
    kel = get_kelurahan_by_id(db, kelurahan_id)
    if not kel:
        raise HTTPException(status_code=404, detail="Kelurahan tidak ditemukan")
    return kel

@router.get("/kecamatan/{kecamatan_id}", response_model=KecamatanResponse)
def detail_kecamatan(kecamatan_id: int, db: Session = Depends(get_db)):
    kec = get_kecamatan_by_id(db, kecamatan_id)
    if not kec:
        raise HTTPException(status_code=404, detail="Kecamatan tidak ditemukan")
    return kec

@router.get("/wilayah-kota", response_model=List[str])
def list_wilayah_kota(db: Session = Depends(get_db)):
    """List wilayah kota (Surabaya Pusat, dll) untuk filter"""
    return get_wilayah_kota_list(db)


@router.get("/alamat/suggest")
def suggest_alamat(
    q: str = Query(
        ...,
        min_length=3,
        description="Kata kunci nama jalan / alamat di Surabaya",
    ),
    kecamatan: Optional[str] = Query(
        None,
        description="Prioritaskan hasil di kecamatan ini (opsional)",
    ),
    limit: int = Query(8, ge=1, le=10),
):
    """Saran alamat (autocomplete) via Geoapify.

    Selalu mengembalikan 200. Jika API key belum diisi / kuota habis /
    internet mati, ``items`` kosong dan frontend memakai saran lokal.
    """
    items = cari_alamat_online(q, kecamatan=kecamatan, limit=limit)
    return {
        "items": items,
        "meta": {
            "sumber": "geoapify",
            "online_tersedia": alamat_online_tersedia(),
        },
    }
