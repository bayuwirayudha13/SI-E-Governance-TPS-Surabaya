"""Saran (autocomplete) alamat jalan di Kota Surabaya.

Sumber utama: Geoapify Geocoding Autocomplete API (data OpenStreetMap).
Kunci API dibaca dari environment ``GEOAPIFY_API_KEY`` dan hanya dipakai di
server — jangan pernah ditaruh di frontend.

Modul ini sengaja dibuat "gagal dengan tenang": kalau kunci belum diisi,
kuota habis, atau internet mati, fungsi mengembalikan list kosong sehingga
frontend otomatis memakai saran lokal (frontend/src/data/alamatSurabaya.js).
"""

from __future__ import annotations

import logging
import os
import re
import threading
import time
from typing import Dict, List, Optional

import httpx

from core.config import GEOAPIFY_API_KEY as _GEOAPIFY_API_KEY_CONFIG

logger = logging.getLogger(__name__)

GEOAPIFY_URL = "https://api.geoapify.com/v1/geocode/autocomplete"

# Kotak wilayah Kota Surabaya (lon_min, lat_min, lon_max, lat_max).
# Sedikit dilebihkan agar jalan di pinggiran (Benowo, Gunung Anyar) ikut masuk.
SURABAYA_RECT = "rect:112.55,-7.42,112.90,-7.12"
SURABAYA_CENTER = "proximity:112.7521,-7.2575"

CACHE_TTL_DETIK = 24 * 60 * 60
CACHE_MAKS_ITEM = 1000

_cache: Dict[str, tuple[float, List[dict]]] = {}
_cache_lock = threading.Lock()

_awalan_kecamatan = re.compile(r"^(kecamatan|kec\.?)\s+", re.IGNORECASE)
_awalan_kelurahan = re.compile(r"^(kelurahan|kel\.?)\s+", re.IGNORECASE)


def _api_key() -> str:
    return (
        os.getenv("GEOAPIFY_API_KEY") or _GEOAPIFY_API_KEY_CONFIG or ""
    ).strip()


def tersedia() -> bool:
    """True jika API key Geoapify sudah dikonfigurasi."""
    return bool(_api_key())


def _bersihkan_label(nilai: Optional[str]) -> str:
    teks = re.sub(r"\s+", " ", (nilai or "").strip())
    teks = _awalan_kecamatan.sub("", teks)
    teks = _awalan_kelurahan.sub("", teks)
    return teks.strip(" ,")


def _cari_dari_teks(formatted: str, pola: str) -> str:
    cocok = re.search(pola, formatted, re.IGNORECASE)
    if not cocok:
        return ""
    return _bersihkan_label(cocok.group(1))


def _kecamatan_valid(nilai: str) -> bool:
    if not nilai:
        return False
    huruf_kecil = nilai.lower()
    if "surabaya" in huruf_kecil:
        return False  # "Kota Surabaya" bukan kecamatan
    if re.match(r"^(kota|kabupaten)\b", huruf_kecil):
        return False
    return True


def _kelurahan_valid(nilai: str) -> bool:
    if not nilai:
        return False
    # OSM kadang mengisi neighbourhood dengan "RW 04" — bukan kelurahan.
    if re.match(r"^(rw|rt)\s*\d+", nilai, re.IGNORECASE):
        return False
    return True


def _ambil_kecamatan(item: dict) -> str:
    formatted = " ".join(
        str(item.get(kunci) or "")
        for kunci in ("formatted", "address_line2")
    )
    # Contoh: "..., Kec. Rungkut, Surabaya, Jawa Timur 60293"
    hasil = _cari_dari_teks(formatted, r"\b(?:kec(?:amatan)?\.?)\s+([^,]+)")
    if _kecamatan_valid(hasil):
        return hasil

    for kunci in ("district", "municipality", "county"):
        nilai = _bersihkan_label(item.get(kunci))
        if _kecamatan_valid(nilai):
            return nilai
    return ""


def _ambil_kelurahan(item: dict) -> str:
    formatted = " ".join(
        str(item.get(kunci) or "")
        for kunci in ("formatted", "address_line2")
    )
    # Contoh: "..., Kel. Kalirungkut, Kec. Rungkut, ..."
    hasil = _cari_dari_teks(formatted, r"\b(?:kel(?:urahan)?\.?)\s+([^,]+)")
    if _kelurahan_valid(hasil):
        return hasil

    for kunci in ("suburb", "village", "neighbourhood", "locality"):
        nilai = _bersihkan_label(item.get(kunci))
        if _kelurahan_valid(nilai):
            return nilai
    return ""


def _nama_pendek(item: dict) -> str:
    """Nama jalan ringkas untuk mengisi kolom alamat warga."""
    jalan = (
        item.get("street")
        or item.get("address_line1")
        or item.get("name")
        or ""
    )
    jalan = re.sub(r"\s+", " ", str(jalan)).strip(" ,")

    nomor = str(item.get("housenumber") or "").strip()
    if not jalan:
        return str(item.get("formatted") or "").strip(" ,")

    if nomor and nomor.lower() not in jalan.lower():
        jalan = f"{jalan} No. {nomor}"

    # Samakan gaya penulisan dengan data lokal: "Jalan X" -> "Jl. X".
    return re.sub(r"^jalan\s+", "Jl. ", jalan, flags=re.IGNORECASE)


def _normalisasi_item(item: dict) -> Optional[dict]:
    kota = str(item.get("city") or item.get("state_district") or "").strip()
    if kota and "surabaya" not in kota.lower():
        return None

    nama = _nama_pendek(item)
    if len(nama) < 4:
        return None

    return {
        "id": item.get("place_id") or "",
        "nama": nama,
        "alamat": nama,
        "label": str(item.get("formatted") or nama).strip(" ,"),
        "kecamatan": _ambil_kecamatan(item),
        "kelurahan": _ambil_kelurahan(item),
        "kota": kota or "Surabaya",
        "lat": item.get("lat"),
        "lon": item.get("lon"),
        "sumber": "geoapify",
    }


def _ambil_dari_cache(kunci: str) -> Optional[List[dict]]:
    with _cache_lock:
        tersimpan = _cache.get(kunci)
        if not tersimpan:
            return None
        waktu, nilai = tersimpan
        if time.time() - waktu > CACHE_TTL_DETIK:
            _cache.pop(kunci, None)
            return None
        return nilai


def _simpan_ke_cache(kunci: str, nilai: List[dict]) -> None:
    with _cache_lock:
        if len(_cache) >= CACHE_MAKS_ITEM:
            # Buang entri paling lama (cukup sederhana, cache kecil).
            tertua = min(_cache.items(), key=lambda pasangan: pasangan[1][0])
            _cache.pop(tertua[0], None)
        _cache[kunci] = (time.time(), nilai)


def cari_alamat_online(
    q: str,
    kecamatan: Optional[str] = None,
    limit: int = 8,
) -> List[dict]:
    """Cari saran alamat via Geoapify. Mengembalikan [] jika tidak tersedia."""
    kata_kunci = re.sub(r"\s+", " ", (q or "")).strip()
    if len(kata_kunci) < 3 or not tersedia():
        return []

    kunci_cache = f"{kata_kunci.lower()}|{(kecamatan or '').lower()}|{limit}"
    cached = _ambil_dari_cache(kunci_cache)
    if cached is not None:
        return cached

    teks_pencarian = kata_kunci
    if "surabaya" not in kata_kunci.lower():
        teks_pencarian = f"{kata_kunci}, Surabaya"

    params = {
        "text": teks_pencarian,
        "filter": SURABAYA_RECT,
        "bias": SURABAYA_CENTER,
        "lang": "id",
        "limit": max(1, min(limit, 10)),
        "format": "json",
        "apiKey": _api_key(),
    }

    try:
        with httpx.Client(timeout=4.5) as client:
            respon = client.get(GEOAPIFY_URL, params=params)
        if respon.status_code != 200:
            logger.warning(
                "Geoapify menolak permintaan (%s): %s",
                respon.status_code,
                respon.text[:200],
            )
            return []
        data = respon.json()
    except Exception as error:  # jaringan mati / timeout / JSON rusak
        logger.warning("Gagal menghubungi Geoapify: %s", error)
        return []

    hasil: List[dict] = []
    terpakai = set()
    for item in data.get("results", []) or []:
        bersih = _normalisasi_item(item)
        if not bersih:
            continue
        kunci_item = bersih["alamat"].lower()
        if kunci_item in terpakai:
            continue
        terpakai.add(kunci_item)
        hasil.append(bersih)

    if kecamatan:
        # Prioritaskan hasil yang kecamatannya cocok, tapi jangan buang sisanya.
        target = _bersihkan_label(kecamatan).lower()
        hasil.sort(
            key=lambda item: 0
            if target and target in (item["kecamatan"] or "").lower()
            else 1
        )

    _simpan_ke_cache(kunci_cache, hasil)
    return hasil
