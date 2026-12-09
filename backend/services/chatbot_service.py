from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from models.jadwal import JadwalPengambilan
from models.warga import Warga
from models.users import User
from models.chat import ChatConversation
from core.timezone import get_wib_now
import logging

logger = logging.getLogger(__name__)

HARI_INDONESIA = [
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
    "Minggu",
]

BULAN_INDONESIA = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
]

PETUGAS_ROLES = (
    "petugas",
    "petugas_pengangkut",
    "petugas_kelurahan",
    "petugas_tps",
)


def get_today_hari(now=None) -> str:
    """Nama hari hari ini menurut WIB (Senin..Minggu)."""
    now = now or get_wib_now()
    return HARI_INDONESIA[now.weekday()]


def _tanggal_indonesia(now=None) -> str:
    now = now or get_wib_now()
    return f"{HARI_INDONESIA[now.weekday()]}, {now.day} {BULAN_INDONESIA[now.month - 1]} {now.year}"


def _format_jadwal(jadwal: JadwalPengambilan) -> str:
    mulai = jadwal.waktu_mulai.strftime("%H:%M") if jadwal.waktu_mulai else "-"
    selesai = jadwal.waktu_selesai.strftime("%H:%M") if jadwal.waktu_selesai else "-"
    lines = [f"- **{jadwal.hari}** ({mulai} - {selesai})", f"  Area: {jadwal.area}"]
    if jadwal.petugas:
        lines.append(f"  Petugas: {jadwal.petugas}")
    return "\n".join(lines)


def _cari_jadwal_wilayah(
    db: Session, kecamatan: str = "", kelurahan: str = ""
):
    """Cari jadwal sesuai kecamatan/kelurahan warga.

    Urutan pencarian:
    1. Kecamatan + kelurahan persis.
    2. Kelurahan saja.
    3. Kolom area mengandung nama kelurahan.
    4. Kecamatan saja.
    """
    if kecamatan and kelurahan:
        hasil = (
            db.query(JadwalPengambilan)
            .filter(
                func.lower(JadwalPengambilan.kecamatan) == kecamatan.lower(),
                func.lower(JadwalPengambilan.kelurahan) == kelurahan.lower(),
            )
            .order_by(JadwalPengambilan.hari, JadwalPengambilan.waktu_mulai)
            .all()
        )
        if hasil:
            return hasil

    if kelurahan:
        hasil = (
            db.query(JadwalPengambilan)
            .filter(func.lower(JadwalPengambilan.kelurahan) == kelurahan.lower())
            .order_by(JadwalPengambilan.hari, JadwalPengambilan.waktu_mulai)
            .all()
        )
        if hasil:
            return hasil

        hasil = (
            db.query(JadwalPengambilan)
            .filter(func.lower(JadwalPengambilan.area).like(f"%{kelurahan.lower()}%"))
            .order_by(JadwalPengambilan.hari, JadwalPengambilan.waktu_mulai)
            .all()
        )
        if hasil:
            return hasil

    if kecamatan:
        hasil = (
            db.query(JadwalPengambilan)
            .filter(func.lower(JadwalPengambilan.kecamatan) == kecamatan.lower())
            .order_by(JadwalPengambilan.hari, JadwalPengambilan.waktu_mulai)
            .all()
        )
        if hasil:
            return hasil

        hasil = (
            db.query(JadwalPengambilan)
            .filter(func.lower(JadwalPengambilan.area).like(f"%{kecamatan.lower()}%"))
            .order_by(JadwalPengambilan.hari, JadwalPengambilan.waktu_mulai)
            .all()
        )
        if hasil:
            return hasil

    return []


def _label_wilayah(kecamatan: str, kelurahan: str) -> str:
    parts = []
    if kelurahan:
        parts.append(f"Kel. {kelurahan}")
    if kecamatan:
        parts.append(f"Kec. {kecamatan}")
    return ", ".join(parts) if parts else "wilayah Anda"


def _reply_jadwal_hari_ini(db: Session, warga: Warga, warga_kecamatan: str, warga_kelurahan: str):
    now = get_wib_now()
    hari_ini = get_today_hari(now)
    semua = _cari_jadwal_wilayah(db, warga_kecamatan, warga_kelurahan)
    jadwal_hari_ini = [j for j in semua if (j.hari or "").strip().lower() == hari_ini.lower()]
    wilayah = _label_wilayah(warga_kecamatan, warga_kelurahan)

    if not jadwal_hari_ini:
        pesan = (
            f"**Jadwal Pengambilan Sampah Hari Ini**\n\n"
            f"📅 {_tanggal_indonesia(now)}\n"
            f"📍 {wilayah}\n\n"
            f"Belum ada jadwal pengambilan sampah untuk wilayah Anda pada hari ini."
        )
        if semua:
            pesan += "\n\nJadwal wilayah Anda pada hari lain:\n" + "\n".join(
                _format_jadwal(j) for j in semua[:5]
            )
        pesan += (
            "\n\nJika sampah Anda belum diangkut, silakan ketik **Belum Diangkut** "
            "agar laporan diteruskan ke admin."
        )
        return pesan

    lines = [
        "**Jadwal Pengambilan Sampah Hari Ini**\n",
        f"📅 {_tanggal_indonesia(now)}",
        f"📍 {wilayah}\n",
    ]
    lines.extend(_format_jadwal(j) for j in jadwal_hari_ini)
    lines.append(
        "\n_Jika petugas belum datang sesuai jadwal, silakan ketik **Belum Diangkut** "
        "agar laporan diteruskan ke admin._"
    )
    return "\n".join(lines)


def _reply_jadwal_wilayah(db: Session, warga_kecamatan: str, warga_kelurahan: str):
    semua = _cari_jadwal_wilayah(db, warga_kecamatan, warga_kelurahan)
    wilayah = _label_wilayah(warga_kecamatan, warga_kelurahan)

    if not semua:
        return (
            f"Belum ada data jadwal pengambilan sampah untuk {wilayah}. "
            "Silakan ketik **Chat ke Admin** agar admin membantu mengecek wilayah Anda."
        )

    lines = ["**Jadwal Petugas di Wilayah Anda**\n", f"📍 {wilayah}\n"]
    lines.extend(_format_jadwal(j) for j in semua)
    lines.append("\n_Jika ada kendala, silakan ketik **Chat ke Admin**._")
    return "\n".join(lines)


def _assign_petugas_untuk_conversation(
    db: Session,
    conversation: ChatConversation,
    warga_kecamatan: str,
    warga_kelurahan: str,
    conversation_type: str,
) -> dict:
    """Assign petugas wilayah ke percakapan dan kembalikan info petugas."""
    try:
        if conversation_type != "general":
            conversation.conversation_type = conversation_type

        if conversation.assigned_petugas_id:
            petugas = (
                db.query(User)
                .filter(User.id == conversation.assigned_petugas_id)
                .first()
            )
            if petugas:
                db.commit()
                return _info_petugas(petugas)

        matched = None

        # Prioritas 1: kelurahan + kecamatan persis.
        if warga_kelurahan and warga_kecamatan:
            matched = (
                db.query(User)
                .filter(
                    User.role.in_(PETUGAS_ROLES),
                    User.is_active == True,
                    func.lower(User.wilayah_kelurahan) == warga_kelurahan.lower(),
                    func.lower(User.wilayah_kecamatan) == warga_kecamatan.lower(),
                )
                .first()
            )

        # Prioritas 2: kecamatan saja.
        if not matched and warga_kecamatan:
            matched = (
                db.query(User)
                .filter(
                    User.role.in_(PETUGAS_ROLES),
                    User.is_active == True,
                    func.lower(User.wilayah_kecamatan) == warga_kecamatan.lower(),
                )
                .first()
            )

        # Prioritas 3: petugas aktif mana saja.
        if not matched:
            matched = (
                db.query(User)
                .filter(User.role.in_(PETUGAS_ROLES), User.is_active == True)
                .first()
            )

        if matched:
            conversation.assigned_petugas_id = matched.id
            db.commit()
            return _info_petugas(matched)

        db.commit()
        return None
    except Exception as e:  # pragma: no cover - defensif
        logger.error(f"Error assigning petugas: {e}")
        db.rollback()
        return None


def _info_petugas(petugas: User) -> dict:
    if petugas.wilayah_kelurahan:
        wilayah = f"Kel. {petugas.wilayah_kelurahan}"
    elif petugas.wilayah_kecamatan:
        wilayah = f"Kec. {petugas.wilayah_kecamatan}"
    else:
        wilayah = "Surabaya"
    return {
        "id": petugas.id,
        "name": petugas.nama_lengkap,
        "role_label": "Petugas"
        if petugas.role in ("petugas", "petugas_pengangkut")
        else "Admin",
        "wilayah": wilayah,
    }


def generate_bot_reply(
    db: Session,
    warga: Warga,
    conversation: ChatConversation,
    message_text: str,
) -> str:
    """Buat balasan bot / tandai routing berdasarkan isi pesan warga."""
    try:
        text_lower = (message_text or "").lower().strip()
        if not text_lower:
            return None

        warga_kelurahan = (warga.kelurahan or "").strip() if warga else ""
        warga_kecamatan = (warga.kecamatan or "").strip() if warga else ""

        # 1. Jadwal hari ini / jadwal pengambilan / jam petugas.
        is_jadwal = any(
            keyword in text_lower
            for keyword in [
                "jadwal",
                "jam berapa",
                "hari apa",
                "kapan diangkut",
                "kapan petugas",
                "jam pengambilan",
            ]
        )
        if is_jadwal:
            if "hari ini" in text_lower:
                return _reply_jadwal_hari_ini(
                    db, warga, warga_kecamatan, warga_kelurahan
                )
            return _reply_jadwal_wilayah(db, warga_kecamatan, warga_kelurahan)

        # 2. Wilayah saya / kapan petugas lewat.
        if any(keyword in text_lower for keyword in ["wilayah", "kapan petugas", "petugas lewat"]):
            return _reply_jadwal_wilayah(db, warga_kecamatan, warga_kelurahan)

        # 3. Keluhan sampah (belum diangkut / menumpuk / bau / penuh / rusak).
        keluhan_keywords = [
            "belum diangkut",
            "belum diambil",
            "menumpuk",
            "rusak",
            "bocor",
            "bau",
            "penuh",
            "tidak diangkut",
        ]
        if any(keyword in text_lower for keyword in keluhan_keywords):
            if conversation:
                assigned = _assign_petugas_untuk_conversation(
                    db,
                    conversation,
                    warga_kecamatan,
                    warga_kelurahan,
                    conversation_type="keluhan",
                )
            else:
                assigned = None

            wilayah = _label_wilayah(warga_kecamatan, warga_kelurahan)
            tujuan = (
                f"{assigned['role_label']} {assigned['name']} ({assigned['wilayah']})"
                if assigned
                else "Admin"
            )
            return (
                "**Laporan keluhan Anda sudah dicatat dan diteruskan.**\n\n"
                f"📍 Wilayah: {wilayah}\n"
                f"👤 Diteruskan ke: {tujuan}\n\n"
                "Mohon tunggu balasan dari admin/petugas. Jika ada foto atau detail "
                "tambahan (alamat/patokan), silakan kirim di chat ini."
            )

        # 4. Permintaan bicara dengan admin/petugas.
        if any(
            keyword in text_lower
            for keyword in [
                "chat ke admin",
                "bicara",
                "langsung",
                "berbicara",
                "admin",
                "petugas",
                "tolong",
                "darurat",
            ]
        ):
            if conversation:
                assigned = _assign_petugas_untuk_conversation(
                    db,
                    conversation,
                    warga_kecamatan,
                    warga_kelurahan,
                    conversation_type="bicara_langsung",
                )
            else:
                assigned = None

            if assigned:
                return (
                    "Permintaan Anda sudah dicatat dan **diteruskan ke "
                    f"{assigned['role_label']} {assigned['name']} "
                    f"({assigned['wilayah']})**. Petugas akan segera merespons "
                    "percakapan Anda. Terima kasih."
                )
            return (
                "Permintaan Anda sudah dicatat dan **diteruskan ke Admin**. "
                "Admin akan segera merespons percakapan Anda. Terima kasih."
            )

        return None
    except Exception as e:  # pragma: no cover - defensif
        logger.error(f"Error in chatbot service: {e}")
        return (
            "Halo! Ada yang bisa saya bantu terkait jadwal pengambilan sampah "
            "atau pelaporan wilayah?"
        )


def handle_bot_or_routing(db: Session, warga_id: int, message_text: str) -> str:
    """Wrapper kompatibilitas untuk pemanggil lama."""
    warga = db.query(Warga).filter(Warga.id == warga_id).first()
    conv = (
        db.query(ChatConversation)
        .filter(
            ChatConversation.warga_id == warga_id,
            ChatConversation.status == "open",
        )
        .order_by(ChatConversation.updated_at.desc())
        .first()
    )
    if not warga:
        return None
    return generate_bot_reply(db, warga, conv, message_text)


def assign_petugas_by_wilayah(
    db: Session,
    warga_id: int,
    warga_kelurahan: str,
    warga_kecamatan: str,
    conversation_type: str = "general",
) -> dict:
    """Wrapper kompatibilitas untuk pemanggil lama."""
    conv = (
        db.query(ChatConversation)
        .filter(
            ChatConversation.warga_id == warga_id,
            ChatConversation.status == "open",
        )
        .order_by(ChatConversation.updated_at.desc())
        .first()
    )
    if not conv:
        return None
    return _assign_petugas_untuk_conversation(
        db, conv, warga_kecamatan, warga_kelurahan, conversation_type
    )
