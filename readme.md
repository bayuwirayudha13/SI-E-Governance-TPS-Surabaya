# SI-PETASAN — Sistem Informasi Pengelolaan TPS Surabaya

Aplikasi e-governance untuk pemantauan dan pengelolaan **Tempat Penampungan Sementara (TPS)** sampah di Kota Surabaya. Masyarakat dapat melihat kondisi TPS secara real-time, mengirim laporan kendala, dan memantau status laporan tanpa perlu login, sementara DLH (admin/superadmin) dan petugas lapangan mendapat panel kerja sesuai perannya.

- **Backend:** FastAPI + SQLAlchemy + MySQL
- **Frontend:** React 19 + Vite + Leaflet (peta OpenStreetMap)
- **Integrasi:** Supabase Storage (foto profil warga), Brevo API (email OTP), WebSocket (live chat)

---

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Peran Pengguna](#peran-pengguna)
3. [Teknologi](#teknologi)
4. [Struktur Proyek](#struktur-proyek)
5. [Prasyarat](#prasyarat)
6. [Instalasi](#instalasi)
7. [Konfigurasi Environment](#konfigurasi-environment)
8. [Menjalankan Aplikasi](#menjalankan-aplikasi)
9. [Akun Demo](#akun-demo)
10. [Ringkasan API](#ringkasan-api)
11. [Migrasi Database](#migrasi-database)
12. [Build & Deployment](#build--deployment)
13. [Dokumentasi Tambahan](#dokumentasi-tambahan)
14. [Troubleshooting](#troubleshooting)
15. [Kontributor](#kontributor)
16. [Lisensi](#lisensi)

---

## Fitur Utama

### Publik (tanpa login)

- **Peta TPS interaktif** — marker berwarna sesuai status kapasitas (Aman / Waspada / Kritis / data belum tersedia), filter kecamatan, kelurahan, jenis, dan status TPS.
- **Detail TPS** — kapasitas, volume aktual, keterisian terakhir hasil monitoring terverifikasi, alamat, dan tombol navigasi Google Maps.
- **Pantau status laporan** — lacak laporan berdasarkan nomor HP pelapor (format `08xx`, `62xx`, atau `+62xx`), lengkap dengan timeline status: *Menunggu → Diproses → Selesai*.
- **Kirim laporan warga** — lapor TPS penuh, bau, rusak, atau tidak terawat beserta foto dan identitas pelapor.
- **Jadwal truk sampah**, panduan pemilahan sampah, artikel/berita, dan kalkulator reward.

### Warga (login)

- Dashboard poin & reward, riwayat setoran sampah.
- QR code rumah permanen untuk proses pengangkutan.
- Live chat dengan admin/petugas.
- Alamat rumah dengan saran nama jalan Surabaya, RT/RW, dan patokan agar petugas mudah menemukan lokasi.
- Edit profil (foto profil disimpan di Supabase Storage).

### Petugas Pengangkut / Petugas Kelurahan

- Scan QR rumah warga, foto bukti pengangkutan, penimbangan sampah anorganik.
- Riwayat pengangkutan dan rekap setoran.

### Petugas TPS

- Monitoring kapasitas TPS yang ditugaskan (dengan validasi geofencing).
- Upload foto kondisi TPS; laporan menunggu verifikasi admin.

### Driver Pengangkut Sampah

- Daftar **TPS prioritas** yang diurutkan dari keterisian terverifikasi tertinggi (Kritis → Waspada → Aman).
- **Peta rute pengangkutan** dengan titik TPS, warna urgensi, estimasi jarak, dan tombol navigasi Google Maps.
- **Jadwal tugas** pengangkutan sesuai kecamatan/TPS yang ditugaskan.
- Akses **baca-saja** untuk kapasitas TPS; laporan monitoring tetap dikirim oleh Petugas TPS.

### Admin / Superadmin

- Dashboard eksekutif: total TPS, volume terpantau, rata-rata keterisian, daftar TPS kritis.
- Verifikasi laporan monitoring petugas TPS + **riwayat verifikasi** (disetujui/ditolak, verifikator, alasan penolakan).
- Kelola laporan warga (ubah status tindak lanjut).
- CRUD TPS, wilayah, jadwal, reward, dan akun pengguna (penghapusan akun aman terhadap relasi foreign key).

---

## Peran Pengguna

| Role | Panel | Keterangan |
|---|---|---|
| `warga` | `WargaPanel.jsx` | Masyarakat terdaftar |
| `petugas_pengangkut` | `PetugasPanel.jsx` | Petugas angkut sampah |
| `petugas_kelurahan` | `PetugasPanel.jsx` | Petugas tingkat kelurahan |
| `petugas_tps` | `PetugasTpsPanel.jsx` | Petugas monitoring TPS per kelurahan |
| `driver_pengangkut` | `PetugasTpsPanel.jsx` | Driver pengangkut, cakupan TPS selebar kecamatan + menu prioritas/rute/jadwal |
| `driver` | `PetugasPanel.jsx` | Role driver lama (armada truk) |
| `admin` | `AdminPanelNew.jsx` | Admin DLH |
| `superadmin` | `SuperadminPanel.jsx` | Akses penuh |

Routing halaman memakai hash (`#beranda`, `#auth`, `#admin`, `#pantau-laporan`, dll.) sehingga bisa dibuka langsung tanpa konfigurasi router tambahan.

---

## Teknologi

**Backend**

| Komponen | Versi / Keterangan |
|---|---|
| Python | 3.10+ |
| FastAPI | 0.141 |
| SQLAlchemy | 2.1 |
| Pydantic | 2.13 |
| Database | MySQL / MariaDB (driver `PyMySQL`) |
| Auth | JWT (`python-jose`) + refresh token + bcrypt |
| Email | Brevo API |
| Storage | Supabase Storage (`foto-profil-warga`) |
| Realtime | WebSocket native FastAPI |

**Frontend**

| Komponen | Versi / Keterangan |
|---|---|
| React | 19 |
| Vite | 8 |
| Axios | HTTP client + interceptor refresh token |
| Leaflet | Peta OpenStreetMap |
| html5-qrcode | Scan QR |
| qrcode.react | Generate QR |

---

## Struktur Proyek

```text
project web/
├── backend/                    # REST API (FastAPI)
│   ├── auth/                   # Login, OTP, JWT, refresh token
│   ├── core/                   # Config, database, security, timezone, Supabase
│   ├── models/                 # Model SQLAlchemy (users, tps, laporan, dll.)
│   ├── routes/                 # Endpoint API per modul
│   ├── schemas/                # Schema Pydantic
│   ├── services/               # Business logic
│   ├── utils/                  # Helper (OTP)
│   ├── uploads/                # File upload lokal (foto, QR)
│   ├── main.py                 # Entry point FastAPI + CORS + static files
│   ├── migrate_laporan_pelapor.py
│   └── requirements.txt
├── frontend/                   # SPA (React + Vite)
│   ├── public/
│   ├── src/
│   │   ├── api/                # Axios client, auth service, API modul
│   │   ├── assets/             # Gambar & ikon
│   │   ├── components/         # Halaman & komponen UI
│   │   ├── data/               # Data statis / mock
│   │   ├── services/           # Service layer
│   │   ├── App.jsx             # Root + hash routing
│   │   ├── index.css           # Style global
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Dev server + proxy /api & /uploads
├── logs/                       # PID/log proses
├── script-lokasi-tps/          # Skrip geocoding data TPS
├── start.ps1 / start.sh        # Jalankan backend + frontend
├── stop.ps1 / stop.sh          # Hentikan proses
├── run.bat                     # Launcher Windows + build + Cloudflare tunnel
├── FastAPI.bat / React.bat     # Tunnel Cloudflare per service
└── readme.md
```

---

## Prasyarat

- **Python 3.10+** dan `pip`
- **Node.js 18+** dan `npm`
- **MySQL / MariaDB** (XAMPP, Laragon, atau server cloud seperti Aiven)
- Akun **Supabase** (opsional, untuk upload foto profil)
- Akun **Brevo** (opsional, untuk kirim OTP email)

---

## Instalasi

### 1. Clone repository

```bash
git clone https://github.com/bayuwirayudha13/SI-E-Governance-TPS-Surabaya.git
cd SI-E-Governance-TPS-Surabaya
```

### 2. Backend

```bash
cd backend

# Windows
python -m venv venv
venv\Scripts\activate

# Linux/macOS
python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

Buat database MySQL (default: `sipk_tps_baru`). Tabel akan dibuat otomatis saat server pertama kali dijalankan (`Base.metadata.create_all`).

### 3. Frontend

```bash
cd frontend
npm install
```

---

## Konfigurasi Environment

### `backend/.env`

```env
# Wajib
SECRET_KEY=ganti-dengan-string-acak-panjang
DATABASE_URL=mysql+pymysql://root:@localhost:3306/sipk_tps_baru

# Email OTP (Brevo)
BREVO_API_KEY=
BREVO_SENDER_EMAIL=
BREVO_SENDER_NAME=SI-PETASAN SUROBOYO
OTP_EXPIRE_MINUTES=5

# Supabase Storage (foto profil warga)
SUPABASE_URL=
SUPABASE_SECRET_KEY=

# Saran alamat warga (Geoapify, opsional)
# Daftar gratis: https://myprojects.geoapify.com (3.000 request/hari, tanpa kartu)
GEOAPIFY_API_KEY=

# Opsional
CORS_ALLOW_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

> Untuk database cloud (host bukan `localhost`), backend mewajibkan file `backend/ca.pem` sebagai sertifikat SSL.

> **Saran alamat (opsional):** isi `GEOAPIFY_API_KEY` lalu restart backend. Tanpa key, form daftar tetap berjalan memakai saran nama jalan lokal (`frontend/src/data/alamatSurabaya.js`). Cek status dengan `GET /api/wilayah/alamat/suggest?q=tunjungan` — `meta.online_tersedia` bernilai `true` jika key aktif.

### `frontend/.env`

```env
# Kosongkan untuk memakai origin halaman (disarankan saat dev via proxy Vite)
VITE_API_URL=http://localhost:8000
```

`frontend/src/api/client.js` otomatis menyesuaikan base URL saat diakses lewat `localhost`, IP LAN, atau tunnel Cloudflare.

---

## Menjalankan Aplikasi

### Cara cepat (Windows)

```powershell
.\start.ps1
```

Perintah di atas menjalankan backend (`http://localhost:8000`) dan frontend (`http://localhost:5173`) di jendela terpisah. Untuk menghentikan: `.\stop.ps1`.

### Manual

```bash
# Terminal 1 — backend
cd backend
venv\Scripts\activate          # Windows
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 — frontend
cd frontend
npm run dev
```

### URL penting

| Layanan | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Health check | http://localhost:8000/health |

Jika `frontend/dist` sudah di-build, backend juga menyajikan SPA tersebut di `/`.

### Script lain

| File | Fungsi |
|---|---|
| `run.bat` | Build frontend, jalankan backend + frontend, buka Cloudflare tunnel |
| `FastAPI.bat` / `React.bat` | Tunnel Cloudflare untuk backend / frontend |
| `start.sh` / `stop.sh` | Versi shell untuk Linux/macOS |

---

## Akun Demo

Jika backend tidak dapat dihubungi, frontend menyediakan **fallback akun demo** (password bebas) untuk eksplorasi UI:

| Role | Email |
|---|---|
| Superadmin | `superadmin@sipetasan.com` |
| Admin | `admin@sipetasan.com` |
| Petugas | `petugas@sipetasan.com` |
| Driver (role lama) | `driver@sipetasan.com` |
| Warga | `warga@sipetasan.com` |

Akun **Driver Pengangkut Sampah** berbasis database (bukan fallback UI) dibuat dengan:

```bash
cd backend
python add_driver_pengangkut_role.py   # sekali saja, untuk menambah enum role
python seed_driver_pengangkut.py       # membuat akun + penugasan TPS + jadwal demo
```

Kredensial default: `driver.pengangkut@sipetasan.com` / `driverpengangkut123`.

> Akun demo hanya untuk pengembangan. Untuk data nyata, buat akun melalui panel superadmin atau seeder database.

---

## Ringkasan API

Semua endpoint (kecuali publik) memakai prefix `/api` dan header `Authorization: Bearer <access_token>`.

| Prefix | Modul |
|---|---|
| `/api/auth` | Login, register warga, OTP, refresh token, logout, reset password, `/me` |
| `/api/tps` | CRUD TPS, `/public` (peta publik + status keterisian terverifikasi) |
| `/api/wilayah` | Kecamatan, kelurahan, dan saran alamat (`/alamat/suggest`) |
| `/api/laporan` | Laporan warga, `/track?no_hp=` (publik), update status |
| `/api/jadwal` | Jadwal pengangkutan |
| `/api/setoran` | Setoran sampah warga |
| `/api/pengambilan` | Data pengambilan sampah |
| `/api/petugas` | Fitur petugas pengangkut (scan QR, foto, timbang) |
| `/api/petugas-tps` | Monitoring TPS, approve/reject, riwayat verifikasi |
| `/api/warga/profile` | Profil & foto warga (Supabase) |
| `/api/admin` | Manajemen pengguna, TPS, wilayah |
| `/api/dashboard` | Statistik dashboard |
| `/api/chat` | Live chat (REST) |
| `/ws/chat/{conversation_id}` | Live chat (WebSocket) |
| `/api/qr` | Generate / validasi QR rumah |

Contoh lacak laporan:

```bash
curl "http://localhost:8000/api/laporan/track?no_hp=081234567890"
```

Dokumentasi interaktif lengkap tersedia di `/docs`.

---

## Migrasi Database

- **Tabel baru** dibuat otomatis oleh `Base.metadata.create_all(bind=engine)` di `backend/main.py`.
- **Perubahan kolom** pada tabel yang sudah ada dijalankan manual lewat skrip migrasi, contoh:

```bash
cd backend
python migrate_laporan_pelapor.py
```

Skrip tersebut menambahkan kolom `nama_pelapor` dan `no_hp_pelapor` pada tabel `laporan_warga` tanpa menghapus data lama (aman dijalankan berulang).

### Migrasi data lokal ke MySQL Aiven

Gunakan `migrate_to_aiven.ps1` di root project (butuh klien `mysql.exe`/`mysqldump.exe` dari Laragon/XAMPP):

```powershell
.\migrate_to_aiven.ps1 `
  -AivenHost "mysql-xxxxxxxx-xxxx.aivencloud.com" `
  -AivenPort 25060 `
  -AivenUser "avnadmin" `
  -AivenDatabase "sipk_tps_baru"
```

Yang dilakukan skrip:

1. Mengetes koneksi ke Aiven (SSL, memakai `backend/ca.pem`) dan MySQL lokal.
2. Backup database Aiven lama ke folder `backups/` sebelum ditimpa.
3. Membuat database tujuan di Aiven bila belum ada.
4. Dump database lokal (`sipk_tps_baru`), lalu import ke Aiven.
5. Memastikan kolom `nama_pelapor` / `no_hp_pelapor` ada.
6. Membandingkan jumlah baris tiap tabel lokal vs Aiven.
7. Mencetak `DATABASE_URL` siap dipakai sebagai environment variable Railway.

Opsi penting:

| Opsi | Fungsi |
| --- | --- |
| `-SkipBackup` | Lewati backup database Aiven lama |
| `-SkipSslVerify` | Jangan pakai SSL/CA (mis. uji ke MySQL lokal) |
| `-CaPath "D:\cert\ca.pem"` | Lokasi CA Aiven jika bukan `backend/ca.pem` |
| `-LocalDatabase`, `-LocalUser`, `-LocalPassword` | Override kredensial MySQL lokal |

> **Perhatian:** dump `mysqldump` berisi `DROP TABLE IF EXISTS`, jadi tabel dengan nama sama di Aiven akan **diganti** dengan data lokal. Backup otomatis dibuat di `backups/` kecuali memakai `-SkipBackup`.

---

## Build & Deployment

### Build frontend

```bash
cd frontend
npm run build      # hasil di frontend/dist
npm run preview    # uji hasil build
```

### Catatan deployment

- Backend dapat dijalankan di Vercel/Railway. Saat `VERCEL` terdeteksi, folder upload dialihkan ke `/tmp/uploads`.
- Set environment variable yang sama seperti `.env` di platform hosting.
- Atur `CORS_ALLOW_ORIGINS` sesuai domain frontend produksi.
- Frontend hanya butuh `VITE_API_URL` yang menunjuk ke URL backend publik.
- Untuk database cloud MySQL, sertakan `backend/ca.pem`.

---

## Dokumentasi Tambahan

| File | Isi |
|---|---|
| `prd_si_petasan_surabaya.md` | Product Requirements Document |
| `features.md` | Daftar fitur per aktor |
| `project_context.md` | Konteks teknis proyek |
| `spesifikasi_integrasi_warga_petugas_si_petasan.md` | Spesifikasi integrasi warga–petugas |
| `implementasi_role_petugas_tps_si_petasan*.md` | Spesifikasi role Petugas TPS |
| `implementasi_live_chat_admin_warga.md` | Desain live chat |
| `LAPORAN_CHAT_IMPLEMENTATION.md` | Laporan implementasi chat |
| `task_integrasi_peta_tps_frontend.md` | Task integrasi peta TPS |
| `TESTING_SWAGGER.md` | Panduan pengujian endpoint via Swagger |

---

## Troubleshooting

| Masalah | Solusi |
|---|---|
| `[DATABASE ERROR] Tidak dapat terhubung ke MySQL` | Nyalakan MySQL (XAMPP/Laragon), cek `DATABASE_URL` dan port `3306` |
| `Sertifikat CA tidak ditemukan: ca.pem` | Tambahkan `backend/ca.pem` untuk database cloud, atau gunakan host `localhost` |
| CORS error di browser | Tambahkan origin frontend ke `CORS_ALLOW_ORIGINS`, lalu restart backend |
| Gambar upload tidak tampil | Pastikan folder `backend/uploads` ada dan endpoint `/uploads` tidak terblokir |
| OTP email gagal terkirim | Isi `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, dan pastikan sender terverifikasi di Brevo |
| Foto profil gagal upload | Cek `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, dan bucket `foto-profil-warga` |
| Frontend menembak URL backend yang salah | Kosongkan `VITE_API_URL` saat dev (memakai origin/proxy Vite) atau sesuaikan nilainya |
| `index.lock` pada git | Hentikan proses git lain, lalu hapus `.git/index.lock` |

---

## Kontributor

| Kontributor | Peran | GitHub |
|---|---|---|
| **Bayu Wirayudha** | Pengembang Backend & pemilik repository | [@bayuwirayudha13](https://github.com/bayuwirayudha13) |
| **Hanif Wijayanto** | Pengembang Frontend| [@hanifwijayanto32](https://github.com/hanifwijayanto32) |

Kontribusi mencakup perancangan arsitektur, backend FastAPI, frontend React, integrasi peta TPS, monitoring kapasitas, laporan warga, live chat, serta dokumentasi proyek.

---

## Lisensi

Proyek ini dikembangkan untuk keperluan akademik (Workshop Pemrograman Framework) dan dapat digunakan sebagai referensi pembelajaran. Hubungi pemilik repository untuk penggunaan lebih lanjut.
