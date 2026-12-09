# Script Presentasi SI-PETASAN — Versi 8 Menit

> Versi ringkas dari `script_presentasi_si_petasan.md`. Dirancang untuk **8 menit demo + penjelasan**, tanpa sesi tanya jawab.
> Prinsip: **satu halaman, satu pesan, satu aksi.** Jangan menjelaskan semua tombol.

---

## 1. Pembagian Waktu (patokan ketat)

| Waktu | Durasi | Bagian | Yang ditunjukkan |
|---|---:|---|---|
| 00:00–00:45 | 45 dtk | Pembukaan + masalah + solusi | Slide / tanpa demo |
| 00:45–01:15 | 30 dtk | Teknologi singkat | Slide arsitektur |
| 01:15–02:30 | 75 dtk | **Landing page** | Peta, lapor, pantau laporan |
| 02:30–03:30 | 60 dtk | **Portal warga** | Dashboard, setor, QR |
| 03:30–04:30 | 60 dtk | **Petugas TPS** | Monitoring + kirim |
| 04:30–05:30 | 60 dtk | **Petugas pengangkut** | Scan QR + timbang |
| 05:30–06:25 | 55 dtk | **Admin** | Verifikasi + laporan warga |
| 06:25–07:00 | 35 dtk | **Superadmin** | Kelola petugas + TPS |
| 07:00–07:30 | 30 dtk | Penutup | Ringkasan + roadmap |
| 07:30–08:00 | 30 dtk | Buffer | Jeda klik / transisi |

> **Aturan emas:** jika waktu sudah lewat 30 detik dari jadwal, **potong bagian yang ditandai ✂️**. Jangan mengejar semua fitur.

---

## 2. Persiapan Cepat (paling penting)

### Siapkan 6 tab, sudah login, sebelum tampil

Buka **tab baru** dengan `Ctrl+L` lalu tempel URL — **jangan “Duplicate tab”**, karena Chrome ikut menyalin sessionStorage.

| Tab | Isi | Cara cepat |
|---|---|---|
| 1 | Landing page (tanpa login) | `http://localhost:5173` |
| 2 | Warga | login tanpa centang “ingat saya” |
| 3 | Petugas TPS | login |
| 4 | Petugas pengangkut | login |
| 5 | Admin | login |
| 6 | Superadmin | login |

- Pindah tab saat presentasi: **`Ctrl+1` sampai `Ctrl+6`**.
- Jangan logout/login di depan audiens — memakan 10–15 detik per akun.
- Jika terpaksa login ulang, satu akun maksimal 10 detik; gunakan akun yang password-nya sudah dihafal.

### Data yang wajib ada

- [ ] 1 laporan monitoring **menunggu verifikasi** (untuk demo admin).
- [ ] 1 laporan warga **Belum Ditindaklanjuti**.
- [ ] 1 akun warga dengan poin + QR.
- [ ] 1 QR rumah untuk scan (bisa input manual).
- [ ] Nomor HP pelapor untuk halaman Pantau Laporan.
- [ ] Screenshot cadangan tiap halaman.

### Jangan dibuka saat demo

Berita & Artikel, Panduan Pemilahan, Tukar Reward, Riwayat Pengambilan, Chat, Tracking TPS, Pengaturan Website (kecuali superadmin singkat).

---

## 3. Naskah 8 Menit

---

### 00:00–00:45 — Pembukaan + Masalah + Solusi (P1)

**[Slide judul]**

> “Selamat pagi, kami dari kelompok [nama]. Kami membuat **SI-PETASAN**, sistem informasi pemetaan kapasitas TPS Kota Surabaya.
>
> Masalahnya sederhana: truk sampah datang ke TPS yang ternyata penuh, warga tidak punya saluran lapor yang jelas, dan data petugas tersebar. Solusi kami ada di satu aplikasi: **peta kapasitas TPS real-time, laporan warga tanpa login, verifikasi berlapis, dan reward untuk warga yang memilah sampah.**
>
> Saya akan menunjukkan halaman publik dan portal warga, lalu rekan saya menunjukkan panel petugas, admin, dan superadmin.”

**Jangan berhenti lama di slide.** Langsung pindah tab.

---

### 00:45–01:15 — Teknologi Singkat (P2)

**[Slide arsitektur]**

> “Singkat saja: frontend **React + Vite** dengan peta **Leaflet/OpenStreetMap**. Backend **FastAPI + MySQL**. Autentikasi **JWT + refresh token** dengan hak akses per role. Chat memakai **WebSocket**, foto profil memakai **Supabase**, dan OTP email memakai **Brevo**.
>
> Arsitekturnya: React memanggil REST API, API membaca dan menulis ke MySQL. Frontend dan backend bisa di-deploy terpisah.”

**Transisi:** “Kita mulai dari halaman publik.”

---

### 01:15–02:30 — Landing Page (P1, 75 detik)

**Klik:** Tab 1.

#### (15 dtk) Hero + peta

> “Ini halaman utama. Perhatikan kanan: ini **peta TPS interaktif**, bukan gambar. Setiap marker adalah TPS dari database, dan warnanya menunjukkan status: hijau aman, kuning waspada, merah kritis. Halaman ini bisa diakses **tanpa login** karena informasi TPS adalah layanan publik.”

#### (25 dtk) Peta + lapor

**Klik:** **Mulai Sekarang** → tab **Kritis** → klik 1 marker → **Lapor Kendala**.

> “Warga bisa memfilter status dan melihat detail TPS. Jika menemukan masalah, klik **Lapor Kendala**. Cukup isi jenis masalah, deskripsi, foto, nama, dan nomor HP — **tanpa registrasi**. Laporan ini masuk ke panel admin, bukan hilang di chat pribadi.”

**Jangan kirim laporan.** Cukup tunjukkan form 5 detik, lalu tutup.

#### (25 dtk) Pantau laporan

**Klik:** menu **Pantau Laporan** → masukkan nomor HP demo → **Cek Status**.

> “Warga bisa melacak laporan hanya dengan nomor HP. Statusnya jelas: **Menunggu → Diproses → Selesai**. Jadi tidak perlu bertanya berulang kali.”

#### (10 dtk) Cukup sebut, jangan demo

> “Di bawahnya masih ada Tentang Kami, Berita, Jenis Sampah, dan kalkulator reward. Semuanya mendukung edukasi pemilahan.”

**Transisi:** “Sekarang masuk ke portal warga.”

---

### 02:30–03:30 — Portal Warga (P1, 60 detik)

**Klik:** Tab 2.

#### (20 dtk) Dashboard

> “Setelah login, warga melihat **poin, total setoran, dan kilogram sampah** dalam satu dashboard. Ada juga pengingat jadwal hari ini dan daftar TPS di sekitar kecamatan.”

#### (20 dtk) Setor & Reward

**Klik:** **Setor & Reward** → pilih **PET** → isi **1 kg**. **Jangan submit.**

> “Warga mendeklarasikan jenis dan perkiraan berat sampah. Perhatikan: setelah dikirim, statusnya **menunggu validasi petugas**, bukan langsung menambah poin. Poin baru masuk setelah petugas menimbang. Ini menjaga data reward tetap akurat.”

#### (20 dtk) QR

**Klik:** **QR & Status Validasi**.

> “Setiap rumah punya **QR permanen**. QR inilah yang nanti dipindai petugas. Warga juga bisa melihat status validasinya.”

**Transisi:** “Sekarang dari sisi petugas TPS.”

---

### 03:30–04:30 — Petugas TPS (P2, 60 detik)

**Klik:** Tab 3.

#### (15 dtk) Dashboard

> “Petugas TPS hanya melihat **TPS yang ditugaskan**. Ada jumlah monitoring, laporan menunggu verifikasi, dan gauge kapasitas. Petugas **tidak bisa langsung mengubah data publik** — mereka mengirim laporan.”

#### (35 dtk) Monitoring

**Klik:** **Monitoring Kapasitas** → pilih TPS → isi volume `6.5` → persentase `82` → catatan singkat → pilih foto contoh → **Kirim**.

> “Empat data wajib: volume aktual, persentase, catatan kondisi, dan **foto bukti**. Setelah dikirim, laporan masuk antrean admin. Data publik baru berubah setelah disetujui.”

**Jika form sudah terisi dari persiapan, langsung klik Kirim** — hemat 15 detik.

#### (10 dtk) Riwayat

> “Riwayat menunjukkan laporan mana yang disetujui atau ditolak, beserta alasannya.”

**Transisi:** “Laporan tadi akan saya verifikasi sebagai admin. Tapi sebelumnya, sisi pengangkutan.”

---

### 04:30–05:30 — Petugas Pengangkut (P2, 60 detik)

**Klik:** Tab 4.

#### (15 dtk) Tugas Hari Ini

> “Petugas pengangkut melihat target pengambilan, lokasi yang sudah diambil, total muatan, dan **urutan titik penjemputan** di peta.”

#### (40 dtk) Scan QR

**Klik:** **Scan QR Warga** → gunakan **input manual** (lebih cepat dan stabil daripada kamera) → tempel isi QR demo.

> “Saat QR dipindai, sistem langsung mengenali rumah dan menampilkan **berat yang tadi dilaporkan warga**. Petugas lalu menimbang aktual, misalnya **1,2 kg**.”

**Klik:** lanjut → isi `1.2` → tunjukkan **estimasi poin** → pilih **foto bukti** → **konfirmasi**.

> “Di sinilah validasi dua arah: warga mengaku, petugas menimbang. Data reward memakai hasil timbangan, bukan klaim warga.”

#### (5 dtk)

> “Semua tersimpan di riwayat, lengkap dengan foto bukti.”

**Jika waktu mepet ✂️:** lewati upload foto, langsung tunjukkan tombol konfirmasi dan jelaskan.

**Transisi:** “Sekarang admin memverifikasi data dari petugas TPS tadi.”

---

### 05:30–06:25 — Admin (P2, 55 detik)

**Klik:** Tab 5.

#### (15 dtk) Dashboard

> “Dashboard admin merangkum **total TPS, volume terpantau, rata-rata keterisian, dan TPS kritis**. Angka ini dihitung dari monitoring yang **sudah diverifikasi**.”

#### (25 dtk) Verifikasi

**Klik:** **Verifikasi Monitoring TPS** → buka laporan dari petugas TPS tadi → tunjukkan foto → **Setujui**.

> “Admin memeriksa angka dan foto, lalu menyetujui atau menolak dengan alasan. Keputusan masuk ke **riwayat verifikasi**. Jadi yang menginput dan yang menyetujui adalah dua peran berbeda.”

#### (15 dtk) Laporan warga

**Klik:** **Laporan Warga** → ubah 1 status menjadi **Diproses**.

> “Laporan warga ditindaklanjuti di sini. Perubahan status langsung terlihat oleh warga di halaman Pantau Laporan.”

**Transisi:** “Terakhir, superadmin.”

---

### 06:25–07:00 — Superadmin (P2, 35 detik)

**Klik:** Tab 6.

#### (10 dtk)

> “Superadmin memegang **master data** dan **manajemen akun**. Bedanya dengan admin: admin menjalankan operasional harian, superadmin mengatur konfigurasi sistem.”

#### (25 dtk)

**Klik:** **Kelola Petugas & Admin** → tunjukkan role + penugasan TPS → **Kelola TPS** → tunjukkan tombol tambah/edit/hapus.

> “Di sini akun petugas dibuat, dihubungkan ke TPS, dan data TPS dikelola. Pemisahan peran ini mencegah satu orang mengubah sekaligus menyetujui data yang sama.”

**Jangan buka Pengaturan Website** kecuali masih ada sisa waktu.

---

### 07:00–07:30 — Penutup (P1)

> “Sebagai rangkuman: **warga** melihat kondisi TPS, melapor, dan menyetor sampah; **petugas TPS** mengirim data kapasitas dengan bukti foto; **petugas pengangkut** memverifikasi lewat QR dan timbangan; **admin dan superadmin** memverifikasi serta mengelola sistem.
>
> Nilai utamanya bukan sekadar peta, tetapi **data yang terverifikasi dan bisa dipertanggungjawabkan**.
>
> Ke depan kami menambahkan geofencing, ekspor laporan, dan notifikasi TPS kritis. Terima kasih.”

**Berhenti. Jangan menambah penjelasan baru setelah “terima kasih”.**

---

## 4. Kalimat Transisi (hafalkan 5 ini saja)

1. “Kita mulai dari halaman publik.”
2. “Sekarang masuk ke portal warga.”
3. “Dari sisi warga, kita lihat sisi petugas TPS.”
4. “Laporan tadi akan diverifikasi admin, tapi sebelumnya sisi pengangkutan.”
5. “Terakhir, superadmin.”

---

## 5. Daftar Potong Cepat (jika molor)

| Jika waktu lebih | Potong ini |
|---|---|
| 15 detik | Riwayat Monitoring petugas TPS |
| 20 detik | Upload foto bukti petugas pengangkut (cukup sebut) |
| 20 detik | Form laporan warga (cukup tunjukkan, jangan isi) |
| 20 detik | Dashboard superadmin (langsung ke Kelola Petugas) |
| 30 detik | Riwayat verifikasi admin |

**Jangan pernah potong:** verifikasi admin, scan QR, dan penutup. Itu inti nilai aplikasi.

---

## 6. Jawaban Singkat untuk 5 Pertanyaan Paling Mungkin

**“Apa bedanya admin dan superadmin?”**
> “Admin mengurus operasional: verifikasi monitoring, laporan warga, jadwal, chat. Superadmin mengurus master data: akun, penugasan petugas, CRUD TPS, pengaturan.”

**“Kenapa laporan petugas harus diverifikasi?”**
> “Untuk menjaga akurasi. Data yang tampil ke publik dipakai untuk keputusan pengangkutan, jadi harus diperiksa. Petugas menginput, admin menyetujui — dua peran berbeda.”

**“Apakah real-time?”**
> “Peta dan dashboard memuat data terbaru dari API. Chat memakai WebSocket. Untuk kapasitas, datanya near real-time karena berasal dari laporan petugas yang diverifikasi.”

**“Bagaimana keamanannya?”**
> “Password di-hash bcrypt, autentikasi JWT + refresh token, hak akses per role, dan ada auto-logout untuk warga.”

**“Apa kekurangannya?”**
> “Geofencing, ekspor PDF/Excel, dan notifikasi otomatis masih roadmap. Versi ini fokus pada alur inti: peta, lapor, monitoring, verifikasi, dan reward.”

---

## 7. Checklist 5 Menit Sebelum Tampil

- [ ] 6 tab sudah terbuka dan sudah login (kecuali landing).
- [ ] `Ctrl+1` … `Ctrl+6` sudah dicoba.
- [ ] Nomor HP demo untuk Pantau Laporan sudah disalin.
- [ ] QR demo sudah disalin untuk input manual.
- [ ] 1 laporan monitoring **menunggu verifikasi** masih ada.
- [ ] 1 laporan warga **belum ditindaklanjuti** masih ada.
- [ ] Screenshot cadangan sudah terbuka di tab terpisah.
- [ ] Notifikasi Windows/WhatsApp dimatikan.
- [ ] Timer 8 menit sudah disiapkan (HP mode diam).
