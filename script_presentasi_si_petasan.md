# Script Presentasi SI-PETASAN

**Sistem Informasi Pemetaan Kapasitas TPS Kota Surabaya**

> Dokumen ini adalah naskah presentasi + panduan demo untuk dua pembicara.
> Bagian bertanda **[DEMO]** adalah aksi klik di aplikasi, bagian **"Narasi"** adalah kalimat yang bisa langsung dibaca.

---

## 0. Informasi Presentasi

| Item | Keterangan |
|---|---|
| Nama aplikasi | **SI-PETASAN** — Sistem Informasi Pemetaan Kapasitas TPS Surabaya |
| Jenis | Aplikasi e-governance berbasis Web-GIS |
| Mitra | Dinas Lingkungan Hidup (DLH) Kota Surabaya (dalam konteks akademik) |
| Durasi target | **15–20 menit** (demo + penjelasan) |
| Jumlah pembicara | 2 orang |
| Audiens | Dosen penguji, mahasiswa, atau peserta presentasi |

### Pesan kunci yang harus selalu diingat audiens

1. **Satu peta, semua TPS** — masyarakat bisa melihat kondisi kapasitas TPS Surabaya secara real-time.
2. **Data lapangan terverifikasi** — petugas TPS mengirim laporan monitoring, admin memverifikasi, baru tampil ke publik.
3. **Warga ikut berperan** — lapor kondisi TPS tanpa login, setor sampah terpilah, dapat poin, tukar reward.

### Pembagian pembicara (bisa ditukar sesuai kesepakatan)

| Pembicara | Materi |
|---|---|
| **P1** | Pembukaan, latar belakang, solusi, landing page, portal warga, penutup |
| **P2** | Gambaran teknologi, panel petugas TPS, petugas pengangkut, admin, superadmin |

> Ganti **P1/P2** dengan nama kalian sebelum berlatih, agar pembagiannya terasa jelas.

---

## 1. Timeline Presentasi

| Waktu | Durasi | Bagian | Pembicara |
|---|---:|---|---|
| 00:00–01:30 | 1,5 menit | Pembukaan + perkenalan | P1 |
| 01:30–03:00 | 1,5 menit | Latar belakang & solusi | P1 |
| 03:00–04:30 | 1,5 menit | Gambaran teknologi & arsitektur | P2 |
| 04:30–08:00 | 3,5 menit | **Landing page** + peta + lapor + pantau laporan | P1 |
| 08:00–10:00 | 2 menit | **Portal warga** | P1 |
| 10:00–11:30 | 1,5 menit | **Petugas TPS** | P2 |
| 11:30–13:00 | 1,5 menit | **Petugas pengangkut** | P2 |
| 13:00–14:30 | 1,5 menit | **Admin** | P2 |
| 14:30–15:30 | 1 menit | **Superadmin** | P2 |
| 15:30–16:30 | 1 menit | Penutup + roadmap | P1 |
| 16:30–20:00 | 3,5 menit | Tanya jawab | P1 & P2 |

> **Jika waktu hanya 10 menit:** lewati Berita & Artikel, Panduan Pemilahan, Tukar Reward, dan Riwayat Pengambilan. Fokus ke: Landing → peta → lapor → warga dashboard → petugas TPS → scan QR → admin verifikasi → penutup.

---

## 2. Checklist Sebelum Presentasi

### H-1 (sehari sebelumnya)

- [ ] Backend dan frontend sudah dites jalan dari awal sampai akhir (bukan hanya dibuka).
- [ ] Database berisi data demo yang “hidup”:
  - [ ] minimal 1 akun **warga** dengan poin > 0, riwayat setoran, dan QR;
  - [ ] minimal 1 akun **petugas TPS** yang ditugaskan ke TPS;
  - [ ] minimal 1 laporan monitoring berstatus **menunggu verifikasi**;
  - [ ] minimal 1 **laporan warga** berstatus “Belum Ditindaklanjuti”;
  - [ ] minimal 1 jadwal pengambilan;
  - [ ] minimal 1 setoran warga yang sudah divalidasi petugas.
- [ ] Siapkan screenshot cadangan untuk setiap halaman (antisipasi internet/database mati).
- [ ] Siapkan akun demo dan **tulis di catatan kecil** (jangan mengandalkan ingatan).
- [ ] Siapkan QR code rumah warga untuk demo scan (bisa dari menu QR warga atau gambar QR yang sudah dicetak).
- [ ] Ukur resolusi proyektor/LCD. Gunakan zoom browser **90–100%** agar tabel tidak terpotong.
- [ ] Matikan notifikasi Windows, WhatsApp Web, dan aplikasi lain.

### 30 menit sebelum tampil

- [ ] Nyalakan MySQL (XAMPP/Laragon) atau pastikan database cloud aktif.
- [ ] Jalankan backend + frontend:
  ```powershell
  .\start.ps1
  ```
  atau manual:
  ```powershell
  # Terminal 1
  cd backend
  venv\Scripts\activate
  python -m uvicorn main:app --host 127.0.0.1 --port 8000

  # Terminal 2
  cd frontend
  npm run dev
  ```
- [ ] Buka `http://localhost:8000/health` → harus merespons sehat.
- [ ] Buka `http://localhost:5173` → landing page tampil.
- [ ] Login cepat ke setiap akun untuk memastikan tidak ada error.
- [ ] Siapkan **dua jendela browser**:
  - Jendela 1 (normal): untuk akun utama.
  - Jendela 2 (incognito/private): untuk akun kedua, agar sesi tidak bertabrakan.
  - **Penting:** saat login, jangan centang “ingat saya”, karena token disimpan di `localStorage` dan bisa menimpa sesi tab lain.
- [ ] Buka tab cadangan: Swagger (`/docs`) dan halaman Pantau Laporan.

### Jangan dilakukan saat demo

- Jangan menghapus data master (TPS, akun, jadwal) di depan audiens.
- Jangan membuka file `.env` atau menampilkan API key.
- Jangan mengklaim fitur yang belum ada (lihat bagian 7).
- Jangan menunggu too long jika ada loading — alihkan ke screenshot cadangan sambil tetap berbicara.

---

## 3. Naskah Presentasi

---

### Bagian 1 — Pembukaan (P1, ±1,5 menit)

**[BERDIRI DI DEPAN, SLIDE JUDUL]**

> **Narasi:**
> “Selamat pagi/siang Bapak/Ibu dan teman-teman. Kami dari kelompok [nama kelompok]. Pada kesempatan ini, kami akan mempresentasikan **SI-PETASAN**, yaitu **Sistem Informasi Pemetaan Kapasitas TPS Kota Surabaya**.
>
> SI-PETASAN adalah aplikasi berbasis web yang membantu masyarakat dan Dinas Lingkungan Hidup dalam **memantau kapasitas TPS secara real-time**, **melaporkan kondisi TPS**, serta **mengelola pengangkutan sampah** secara terintegrasi.
>
> Presentasi akan kami bagi menjadi dua bagian. Saya akan menjelaskan latar belakang, halaman publik, dan portal warga. Rekan saya akan menjelaskan panel petugas, admin, dan superadmin. Setelah itu kami buka sesi tanya jawab.”

**[PERKENALKAN ANGGOTA DAN PEMBAGIAN TUGAS]**

> “Sebelum masuk ke aplikasi, izinkan kami menjelaskan masalah yang ingin kami selesaikan.”

---

### Bagian 2 — Latar Belakang & Solusi (P1, ±1,5 menit)

**[SLIDE: 3 MASALAH UTAMA]**

> **Narasi:**
> “Bayangkan pagi hari. Sebuah truk sampah datang ke TPS, tetapi TPS ternyata sudah penuh. Truk harus mencari TPS lain, bahan bakar terbuang, dan sampah menumpuk lebih lama. Di sisi lain, warga melihat TPS penuh tetapi tidak punya saluran cepat untuk melapor. Petugas di lapangan mencatat kondisi secara manual, sehingga data di kantor sering terlambat.
>
> Dari situ, kami melihat tiga masalah utama:
>
> **Pertama, informasi kapasitas TPS tidak real-time.** Warga dan petugas tidak tahu TPS mana yang masih aman dan mana yang kritis.
>
> **Kedua, pelaporan warga masih manual.** Laporan lewat telepon atau pesan pribadi sulit dilacak statusnya.
>
> **Ketiga, data pengangkutan dan monitoring tersebar.** Tidak ada satu sumber data yang bisa dipakai bersama oleh warga, petugas, dan DLH.”

**[SLIDE: SOLUSI SI-PETASAN]**

> “SI-PETASAN menjawab tiga masalah itu dengan empat pilar:
>
> 1. **Petakan** — semua TPS ditampilkan di peta interaktif dengan status warna: hijau untuk aman, kuning untuk waspada, merah untuk kritis.
> 2. **Pantau** — petugas TPS mengirim laporan kapasitas beserta foto, lalu admin memverifikasi.
> 3. **Lapor** — warga bisa melaporkan TPS penuh, rusak, atau tidak terawat tanpa perlu login, dan memantau status laporan hanya dengan nomor HP.
> 4. **Berdayakan** — warga yang memilah sampah anorganik mendapat poin yang bisa ditukar menjadi saldo e-wallet.
>
> Jadi, aplikasi ini bukan hanya peta. Ini adalah **alur kerja lengkap** dari warga, petugas lapangan, sampai pengambil keputusan di DLH.”

---

### Bagian 3 — Gambaran Teknologi (P2, ±1,5 menit)

**[SLIDE: ARSITEKTUR SEDERHANA]**

> **Narasi:**
> “Sebelum masuk ke demo, saya jelaskan singkat teknologi yang kami gunakan.
>
> Di sisi **frontend**, kami memakai **React 19** dengan **Vite**. Peta interaktif menggunakan **Leaflet** dengan peta **OpenStreetMap**, sehingga tidak bergantung pada Google Maps API yang berbayar.
>
> Di sisi **backend**, kami memakai **FastAPI** dengan **SQLAlchemy** dan database **MySQL**. Autentikasi menggunakan **JWT access token + refresh token**, password di-hash dengan **bcrypt**, dan hak akses diatur per role atau **RBAC**.
>
> Ada beberapa integrasi pendukung:
> - **WebSocket** untuk live chat antara warga dan admin;
> - **Supabase Storage** untuk foto profil warga;
> - **Brevo API** untuk mengirim kode OTP saat registrasi dan reset password;
> - **Geoapify** sebagai saran alamat (opsional; jika tidak aktif, aplikasi tetap berjalan dengan data alamat lokal).
>
> Arsitekturnya sederhana: React mengirim request lewat Axios ke REST API FastAPI, lalu FastAPI membaca/menulis ke MySQL. Untuk chat, koneksi tetap terbuka lewat WebSocket. Dengan pemisahan ini, frontend dan backend bisa dikembangkan serta di-deploy secara terpisah.”

**[TRANSISI KE P1]**

> “Baik, sekarang kita masuk ke aplikasinya. Saya serahkan kembali ke [P1].”

---

### Bagian 4 — Landing Page (P1, ±3,5 menit)

#### 4.1 Beranda / Hero

**[DEMO — buka `http://localhost:5173`]**

**Aksi:**
1. Tunjukkan halaman paling atas.
2. Sorot judul “Kelola sampah, selamatkan bumi!”.
3. Sorot peta di sebelah kanan dan marker TPS.
4. Sebutkan menu navbar: Beranda, Tentang Kami, Fitur, Berita & Artikel, Jenis Sampah, Pantau Laporan, Login.

> **Narasi:**
> “Ini adalah halaman utama SI-PETASAN. Bagian pertama langsung menampilkan dua hal: **pesan utama** dan **peta TPS interaktif**.
>
> Peta ini bukan gambar statis. Setiap marker adalah TPS yang datanya diambil dari database. Warna marker menunjukkan status kapasitas. Ada tombol **Mulai Sekarang** untuk membuka peta penuh, dan **Pantau Laporan** untuk melacak laporan warga.
>
> Perhatikan bahwa halaman ini bisa diakses **tanpa login**. Ini disengaja, karena informasi kondisi TPS adalah layanan publik.”

#### 4.2 Peta TPS & Laporan Warga Tanpa Login

**[DEMO — klik “Mulai Sekarang”]**

**Aksi:**
1. Di modal peta, tunjukkan kolom pencarian “Cari nama TPS atau kecamatan...”.
2. Klik tab status: **Semua → Aman → Waspada → Kritis**.
3. Klik salah satu marker → tampilkan detail TPS.
4. Klik **“Lapor Kendala”**.
5. Tunjukkan form: pilih jenis laporan, deskripsi, foto, identitas pelapor (nama + no HP).
6. (Opsional) Isi cepat lalu klik **“Kirim Laporan Sekarang”** sampai muncul konfirmasi.
7. Tunjukkan tombol **“Pantau Status Laporan”** pada layar sukses.

> **Narasi:**
> “Di sini warga bisa mencari TPS, memfilter berdasarkan status, dan melihat detail seperti alamat, kapasitas, serta keterisian terakhir.
>
> Jika menemukan masalah, warga cukup klik **Lapor Kendala**. Tidak perlu registrasi. Cukup isi jenis masalah, deskripsi, foto, nama, dan nomor HP. Setelah terkirim, warga langsung mendapat nomor acuan dan bisa memantau statusnya.
>
> Ini penting: **laporan warga masuk ke panel admin**, bukan hilang di chat pribadi. Jadi ada jejak dan status yang jelas.”

#### 4.3 Pantau Status Laporan

**[DEMO — buka menu “Pantau Laporan” di navbar, atau klik tombol dari layar sukses]**

**Aksi:**
1. Masukkan nomor HP yang tadi dipakai melapor (atau nomor demo yang sudah disiapkan).
2. Klik **“Cek Status”**.
3. Tunjukkan kartu hasil: kategori, TPS, deskripsi, dan **timeline status**.

> **Narasi:**
> “Halaman ini adalah layanan pelacakan laporan. Warga hanya perlu memasukkan nomor HP yang dipakai saat melapor. Sistem mengenali format `08xx`, `62xx`, maupun `+62xx`.
>
> Statusnya sederhana dan mudah dipahami: **Menunggu → Diproses → Selesai**. Jadi warga tidak perlu bertanya berulang kali, dan admin punya kewajiban untuk memperbarui status.”

#### 4.4 Bagian Pendukung Landing Page (singkat)

**Aksi:**
1. Scroll ke **Tentang Kami** — tunjukkan foto TPA Benowo.
2. Scroll ke **Fitur Utama** — tunjukkan tiga pilar: Web-GIS, bank sampah/reward, early warning.
3. Klik **“Simulasi Reward Sampah”** → tunjukkan pilihan jenis plastik dan estimasi poin.
4. Tutup modal.
5. Scroll ke **Berita & Artikel** → tunjukkan kartu dan navigasi halaman.
6. Scroll ke **Jenis Sampah** → tunjukkan tiga kartu: Organik, Anorganik, Residu.
7. Klik **“Dapatkan Reward”** pada kartu Anorganik (membuka kalkulator yang sama) atau **“Panduan Penanganan”**.

> **Narasi:**
> “Selain peta dan laporan, landing page juga mengedukasi. Ada bagian **Tentang Kami** yang menjelaskan keterkaitan dengan DLH dan TPA Benowo, ada **Fitur Utama**, **Berita & Artikel**, dan **Jenis Sampah**.
>
> Kalkulator reward ini bukan sekadar tampilan. Warga bisa memilih jenis plastik — misalnya PET, HDPE, atau PP — memasukkan berat, lalu melihat estimasi poin dan rupiah. Ini menjadi jembatan antara edukasi pemilahan dan fitur setoran di portal warga.”

#### 4.5 Login & Registrasi

**[DEMO — klik “Login” di navbar]**

**Aksi:**
1. Tunjukkan halaman login.
2. Tunjukkan tab **Daftar** → form registrasi warga.
3. Jelaskan alur OTP email.
4. Tunjukkan **Lupa Password**.

> **Narasi:**
> “Untuk masuk ke portal, pengguna menggunakan email dan password. SI-PETASAN memiliki beberapa role: warga, petugas pengangkut, petugas TPS/kelurahan, driver, admin, dan superadmin.
>
> Warga yang baru mendaftar akan menerima **kode OTP lewat email** melalui Brevo. OTP ini berlaku beberapa menit dan bisa dikirim ulang. Fitur lupa password juga memakai OTP, sehingga tidak ada password yang dikirim dalam bentuk teks biasa.
>
> Setelah login, sistem akan mengarahkan pengguna ke panel sesuai rolenya. Ini yang akan kita lihat berikutnya.”

---

### Bagian 5 — Portal Warga (P1, ±2 menit)

**[DEMO — login sebagai akun warga. Gunakan jendela browser terpisah.]**

#### 5.1 Dashboard

**Aksi:**
1. Tunjukkan sidebar: Dashboard, Jadwal Pengambilan, Setor & Reward, Tukar Reward, Riwayat Pengambilan, QR & Status Validasi, Panduan Pemilahan, Chat Admin, Tracking TPS, Profil & Pengaturan.
2. Sorot kartu statistik: **Poin Saya**, **Total Setoran**, **Sampah Disetor**.
3. Sorot banner jadwal pengambilan hari ini.
4. Sorot daftar **TPS Aktif di Kecamatan** dan **Jadwal Minggu Ini**.

> **Narasi:**
> “Ini adalah portal warga. Di dashboard, warga langsung melihat tiga angka penting: poin yang dimiliki, berapa kali sudah setor, dan total kilogram sampah yang disetor.
>
> Ada juga pengingat jadwal pengambilan hari ini, daftar TPS di sekitar kecamatan, dan ringkasan jadwal minggu ini. Semua informasi yang biasanya tersebar sekarang ada di satu tempat.”

#### 5.2 Setor & Reward

**[DEMO — klik “Setor & Reward”]**

**Aksi:**
1. Pilih salah satu jenis plastik, misalnya **PET**.
2. Masukkan berat, misalnya **1,0 kg**.
3. Tunjukkan ringkasan setoran dan tombol kirim.
4. Klik **“Kirim Setoran Sampah”**.
5. Tunjukkan pesan: **“Menunggu validasi petugas untuk mendapatkan poin.”**

> **Narasi:**
> “Di menu Setor & Reward, warga mendeklarasikan sampah plastik yang akan disetor: jenisnya dan perkiraan beratnya.
>
> Perhatikan pesannya: setelah dikirim, statusnya **menunggu validasi petugas**, bukan langsung menambah poin. Ini penting untuk menjaga integritas data. Poin baru masuk setelah petugas memverifikasi berat aktual di lapangan.
>
> Jadi ada dua sisi validasi: warga mengaku, petugas menimbang. Data yang dipakai untuk reward adalah hasil timbangan petugas.”

#### 5.3 QR & Status Validasi

**[DEMO — klik “QR & Status Validasi”]**

**Aksi:**
1. Tunjukkan QR code permanen rumah warga.
2. Jelaskan bahwa QR ini yang dipindai petugas.
3. Tunjukkan status validasi dan alur validasi.

> **Narasi:**
> “Setiap warga memiliki **QR code permanen** untuk rumahnya. QR ini tidak berubah-ubah, jadi bisa dicetak dan ditempel di rumah.
>
> Saat petugas datang, petugas memindai QR ini. Sistem langsung mengenali rumah, alamat, dan data warga. Setelah penimbangan dan foto bukti, status validasi warga akan berubah. Warga bisa melihat prosesnya secara transparan di halaman ini.”

#### 5.4 Tukar Reward

**[DEMO — klik “Tukar Reward”]**

**Aksi:**
1. Tunjukkan daftar paket: Rp10.000, Rp25.000, Rp50.000, Rp100.000.
2. Pilih satu paket.
3. Tunjukkan pilihan e-wallet: **DANA, OVO, GoPay, ShopeePay**.
4. Tunjukkan form penukaran dan riwayat penukaran.

> **Narasi:**
> “Poin yang sudah terkumpul bisa ditukar menjadi saldo e-wallet. Tersedia beberapa nominal dan beberapa pilihan dompet digital.
>
> Warga mengisi data penerima, lalu sistem mencatat transaksi penukaran. Riwayatnya bisa dilihat, sehingga warga punya bukti dan admin punya jejak audit.”

#### 5.5 Chat Admin, Tracking TPS, dan Profil (super singkat)

**Aksi:**
1. Buka **Chat Admin** → tunjukkan kolom chat.
2. Buka **Tracking TPS** → tunjukkan peta dan daftar TPS sekitar.
3. Buka **Profil & Pengaturan** → tunjukkan foto profil, alamat, RT/RW, patokan.

> **Narasi:**
> “Warga juga bisa **chat langsung dengan admin** melalui WebSocket, melihat **peta TPS** di sekitar tempat tinggal, dan mengatur profil.
>
> Pada profil, warga bisa mengunggah foto, mengisi alamat, RT/RW, serta patokan seperti ‘sebelah warung Bu Sri’. Detail seperti ini terdengar sederhana, tetapi sangat membantu petugas menemukan rumah warga.”
>
> “Satu catatan: portal warga memiliki **auto-logout karena inaktivitas**, untuk mengurangi risiko akun ditinggal terbuka di perangkat umum.”

---

### Bagian 6 — Petugas TPS (P2, ±1,5 menit)

**[DEMO — login sebagai akun `petugas_tps`. Gunakan jendela kedua.]**

#### 6.1 Dasbor Petugas TPS

**Aksi:**
1. Tunjukkan sidebar: **Dasbor Utama**, **Peta GIS TPS Ditugaskan**, **Monitoring Kapasitas**, **Riwayat Monitoring**.
2. Sorot statistik: jumlah TPS ditugaskan, total monitoring, laporan menunggu, disetujui, ditolak.
3. Sorot **gauge kapasitas** dan monitoring terakhir.

> **Narasi:**
> “Sekarang masuk ke sisi petugas. Petugas TPS hanya melihat **TPS yang ditugaskan kepadanya**. Ini penerapan RBAC, bukan hanya tampilan.
>
> Di dasbor, petugas melihat berapa TPS yang menjadi tanggung jawabnya, berapa laporan monitoring yang sudah dikirim, dan berapa yang masih menunggu verifikasi admin. Gauge kapasitas memberi gambaran cepat: hijau, kuning, atau merah.
>
> Yang perlu ditekankan: petugas **tidak bisa mengubah data TPS secara langsung**. Mereka mengirim laporan monitoring, lalu admin yang memverifikasi.”

#### 6.2 Monitoring Kapasitas

**[DEMO — klik “Monitoring Kapasitas”]**

**Aksi:**
1. Tunjukkan pilihan TPS yang ditugaskan.
2. Isi **volume aktual (m³)**, misalnya `6.5`.
3. Isi **persentase kapasitas**, misalnya `82`.
4. Isi **catatan kondisi**, misalnya “TPS mulai penuh, ada tumpukan di sisi timur.”
5. Pilih **foto kondisi TPS** (siapkan file contoh).
6. Klik **Kirim**.
7. Tunjukkan pesan bahwa laporan **menunggu verifikasi**.

> **Narasi:**
> “Form monitoring berisi empat hal: volume aktual, persentase kapasitas, catatan kondisi, dan foto bukti. Foto ini penting karena menjadi bukti visual bahwa petugas benar-benar berada di lokasi.
>
> Setelah dikirim, laporan masuk ke antrean verifikasi admin. Data publik belum berubah sampai admin menyetujuinya. Jadi ada **four-eyes principle**: yang menginput dan yang menyetujui adalah dua peran berbeda.”

#### 6.3 Peta GIS dan Riwayat Monitoring

**[DEMO — klik “Peta GIS TPS Ditugaskan”, lalu “Riwayat Monitoring”]**

**Aksi:**
1. Tunjukkan marker TPS di peta.
2. Buka Riwayat → tunjukkan status per laporan: menunggu, disetujui, ditolak beserta alasannya.

> **Narasi:**
> “Peta GIS membantu petugas melihat sebaran TPS yang menjadi tanggung jawabnya.
>
> Di Riwayat Monitoring, petugas bisa melihat apakah laporannya disetujui atau ditolak, termasuk alasan penolakan. Ini memberi umpan balik, sehingga kualitas laporan berikutnya meningkat.”

---

### Bagian 7 — Petugas Pengangkut (P2, ±1,5 menit)

**[DEMO — logout, lalu login sebagai `petugas_pengangkut`.]**

#### 7.1 Tugas Hari Ini

**Aksi:**
1. Tunjukkan sidebar: **Tugas Hari Ini**, **Scan QR Warga**, **Riwayat Pengambilan**, **Peta Rute Driver**.
2. Sorot tiga kartu: **Target pengambilan**, **Sudah diambil**, **Total muatan**.
3. Sorot peta rute dan urutan titik penjemputan.

> **Narasi:**
> “Petugas pengangkut bertugas menjemput sampah terpilah dari rumah warga. Di halaman Tugas Hari Ini, petugas melihat target pengambilan, jumlah lokasi yang sudah diambil, dan total muatan truk.
>
> Ada juga peta rute beserta urutan titik penjemputan, sehingga petugas tidak perlu menentukan urutan sendiri.
>
> Alur kerjanya sederhana: datang ke rumah, pindai QR, timbang, foto, konfirmasi. Semua tercatat otomatis.”

#### 7.2 Scan QR Warga

**[DEMO — klik “Scan QR Warga”]**

**Aksi:**
1. Tunjukkan kamera scanner dan opsi input manual.
2. Pindai QR warga yang sudah disiapkan (atau gunakan input manual).
3. Tunjukkan layar **“QR Berhasil Dipindai”**:
   - nama warga,
   - kelurahan/alamat,
   - berat yang dilaporkan warga,
   - jenis sampah.
4. Klik lanjut → masuk ke form konfirmasi.
5. Isi **berat aktual timbangan**, misalnya `1,2 kg`.
6. Tunjukkan **estimasi reward poin** yang muncul otomatis.
7. Unggah **foto bukti pengambilan**.
8. Klik konfirmasi/simpan.

> **Narasi:**
> “Ini bagian inti dari integrasi warga–petugas. Petugas memindai QR rumah. Sistem langsung menampilkan data warga dan **berat yang tadi dilaporkan warga**.
>
> Lalu petugas menimbang sampah secara aktual dan memasukkan beratnya. Sistem menghitung estimasi poin untuk warga. Sebelum menyimpan, petugas wajib mengunggah foto bukti pengambilan.
>
> Perhatikan bahwa data yang dipakai adalah **berat aktual timbangan**, bukan angka yang diklaim warga. Di sinilah validasi dua arah terjadi: warga mengaku, petugas memverifikasi.”

#### 7.3 Riwayat dan Peta Rute

**[DEMO — klik “Riwayat Pengambilan”, lalu “Peta Rute Driver”]**

**Aksi:**
1. Buka detail salah satu riwayat → tunjukkan berat, foto bukti, dan status.
2. Buka peta rute → tunjukkan TPS prioritas dan titik tujuan.

> **Narasi:**
> “Semua pengambilan tersimpan di riwayat, lengkap dengan foto bukti. Ini bisa dipakai admin untuk rekap dan audit.
>
> Untuk driver, tersedia peta rute yang menampilkan TPS prioritas. TPS dengan status merah atau kuning bisa didahulukan, sehingga armada tidak perlu berkeliling tanpa arah.”

---

### Bagian 8 — Admin (P2, ±1,5 menit)

**[DEMO — login sebagai `admin`.]**

#### 8.1 Dashboard Admin

**Aksi:**
1. Tunjukkan sidebar admin: Dashboard, Peta Lokasi TPS, Verifikasi Monitoring TPS, Kelola Data Warga, Jadwal Pengambilan, Chat ke Warga, Riwayat Pengambilan, Laporan Warga.
2. Sorot kartu: **total TPS**, **volume terpantau**, **rata-rata keterisian**, **TPS kritis**.
3. Sorot daftar TPS kritis dan ringkasan wilayah.

> **Narasi:**
> “Di sisi admin, fokusnya adalah pengawasan dan tindak lanjut. Dashboard menampilkan total TPS, volume yang terpantau, rata-rata keterisian, dan daftar TPS kritis.
>
> Angka-angka ini dihitung dari **laporan monitoring yang sudah diverifikasi**, bukan dari input mentah petugas. Jadi dashboard ini bisa dijadikan dasar pengambilan keputusan.”

#### 8.2 Verifikasi Monitoring TPS

**[DEMO — klik “Verifikasi Monitoring TPS”]**

**Aksi:**
1. Tunjukkan daftar laporan **Menunggu Verifikasi** (hasil demo petugas TPS tadi).
2. Buka salah satu → tunjukkan volume, persentase, catatan, dan foto.
3. Klik **Setujui** (atau **Tolak** dengan alasan).
4. Buka tab **Riwayat Verifikasi** → tunjukkan filter dan detail verifikator.

> **Narasi:**
> “Inilah inti kontrol kualitas. Admin melihat laporan yang dikirim petugas, memeriksa foto dan angkanya, lalu memutuskan **Setujui** atau **Tolak**.
>
> Jika ditolak, admin menuliskan alasan. Semua keputusan masuk ke **Riwayat Verifikasi**, lengkap dengan siapa yang memverifikasi dan kapan. Jadi tidak ada data yang ‘hilang’ atau berubah tanpa jejak.”

#### 8.3 Laporan Warga dan Chat

**[DEMO — klik “Laporan Warga”]**

**Aksi:**
1. Tunjukkan tabel laporan warga: waktu, pelapor, TPS, kategori, deskripsi, status, aksi.
2. Ubah status salah satu laporan menjadi **Diproses** atau **Selesai**.
3. Buka **Chat ke Warga** → balas pesan dari warga (jika sudah dikirim di sesi warga).

> **Narasi:**
> “Laporan warga masuk ke tabel ini. Admin bisa melihat identitas pelapor, TPS yang dilaporkan, kategori masalah, dan foto. Statusnya bisa diubah mengikuti alur **Menunggu → Diproses → Selesai**.
>
> Perubahan status ini langsung terlihat oleh warga di halaman Pantau Laporan. Jadi ada transparansi dua arah.
>
> Admin juga bisa membalas chat warga secara real-time melalui WebSocket. Ini mengurangi ketergantungan pada nomor pribadi petugas.”

#### 8.4 Jadwal, Warga, dan Riwayat Pengambilan

**Aksi:**
1. Buka **Jadwal Pengambilan** → tunjukkan tombol tambah jadwal dan tabel jadwal.
2. Buka **Kelola Data Warga** → tunjukkan tabel read-only: nama, email, no HP, poin, tanggal bergabung.
3. Buka **Riwayat Pengambilan** → tunjukkan rekap.

> **Narasi:**
> “Admin juga mengelola jadwal pengambilan yang tampil ke publik, melihat data warga secara **read-only**, dan memantau rekap pengambilan.
>
> Data warga sengaja read-only di level admin, agar perubahan data sensitif tetap terkontrol.”

---

### Bagian 9 — Superadmin (P2, ±1 menit)

**[DEMO — login sebagai `superadmin`.]**

**Aksi:**
1. Tunjukkan sidebar: Dashboard, Data Pengguna & Warga, Kelola Petugas & Admin, Kelola TPS, Verifikasi Monitoring TPS, Jadwal, Laporan Warga, Pengaturan Website.
2. Buka **Data Pengguna & Warga** → tunjukkan daftar pengguna.
3. Buka **Kelola Petugas & Admin** → tunjukkan pembuatan akun, role, dan penugasan TPS.
4. Buka **Kelola TPS** → tunjukkan CRUD TPS (tambah/edit/hapus) dan relasi TPS–kelurahan.
5. Buka **Pengaturan Website** → tunjukkan nama website, email, dan tombol simpan.

> **Narasi:**
> “Superadmin memegang kendali penuh atas **master data** dan **manajemen akun**. Perbedaannya dengan admin penting:
>
> - **Admin** fokus pada operasional harian: verifikasi monitoring, tindak lanjut laporan, jadwal, chat, dan rekap.
> - **Superadmin** fokus pada konfigurasi sistem: membuat akun petugas, menugaskan petugas ke TPS, mengelola data TPS, dan pengaturan website.
>
> Pemisahan ini mengurangi risiko satu orang mengubah data sekaligus menyetujuinya sendiri.
>
> Saat menghapus akun, sistem juga menangani relasi foreign key, sehingga data historis tidak rusak. Ini detail teknis yang sering terlewat, tetapi penting agar aplikasi aman dipakai jangka panjang.”

---

### Bagian 10 — Penutup (P1, ±1 menit)

**[SLIDE: RINGKASAN & ROADMAP]**

> **Narasi:**
> “Sebagai rangkuman, SI-PETASAN menghubungkan empat pihak dalam satu alur:
>
> - **Warga** melihat kondisi TPS, melapor, menyetor sampah, dan mendapat reward.
> - **Petugas TPS** mengirim data kapasitas beserta bukti foto.
> - **Petugas pengangkut** memverifikasi setoran lewat QR dan timbangan.
> - **Admin dan superadmin** memverifikasi, menindaklanjuti, dan mengelola master data.
>
> Nilai utamanya bukan sekadar tampilan peta, tetapi **data yang terverifikasi dan bisa dipertanggungjawabkan**.
>
> Ke depan, kami ingin menambahkan validasi geofencing untuk memastikan petugas benar-benar berada di lokasi TPS, ekspor laporan ke PDF/Excel, notifikasi otomatis untuk TPS kritis, serta peningkatan performa peta untuk data yang lebih besar.
>
> Sekian presentasi dari kami. Terima kasih atas perhatiannya. Kami siap menerima pertanyaan.”

---

## 4. Skenario Demo Utuh (jika ingin bercerita, bukan per menu)

Gunakan alur ini agar presentasi terasa seperti satu cerita, bukan tur fitur.

> “Pagi ini, **Ibu Sari** membuka SI-PETASAN. Ia melihat TPS dekat rumahnya berwarna merah. Ia klik **Lapor Kendala**, mengirim foto, lalu mendapat nomor acuan.
>
> Di sisi lain, **Pak Hendra**, petugas TPS, mengirim laporan monitoring: TPS 82% penuh dengan foto. Laporan itu masuk ke admin. **Admin DLH** memverifikasi, lalu status TPS berubah di peta publik.
>
> Sore harinya, **petugas pengangkut** datang ke rumah Ibu Sari. Ia memindai QR rumah, menimbang 1,2 kg plastik, memotret bukti, dan mengonfirmasi. Poin Ibu Sari bertambah.
>
> Ibu Sari membuka portal warga, melihat poinnya, lalu menukarnya dengan saldo e-wallet. Semua tercatat. Itulah SI-PETASAN: satu data, banyak peran, satu tujuan — Surabaya yang lebih bersih.”

---

## 5. Bank Pertanyaan & Jawaban

### “Kenapa memakai React dan FastAPI?”

> “Kami memilih React karena cocok untuk aplikasi peta yang interaktif dan berbasis komponen. FastAPI kami pilih karena ringan, cepat, mendukung validasi data dengan Pydantic, dan dokumentasi API otomatis lewat Swagger. Kombinasi ini mempercepat pengembangan frontend dan backend secara terpisah.”

### “Apakah datanya real-time? Bagaimana caranya?”

> “Untuk peta dan dashboard, data dimuat dari API dan diperbarui saat halaman dibuka atau setelah aksi tertentu. Untuk chat, kami memakai WebSocket sehingga pesan muncul tanpa refresh. Untuk monitoring kapasitas, data bersifat near real-time karena bergantung pada laporan petugas yang diverifikasi admin, bukan sensor otomatis.”

### “Bagaimana keamanan aplikasinya?”

> “Password di-hash dengan bcrypt. Autentikasi memakai JWT access token dan refresh token. Setiap endpoint dilindungi role-based access control, dan di frontend ada ProtectedRoute. Ada juga auto-logout untuk warga setelah periode inaktivitas. Data sensitif seperti API key disimpan di environment variable, bukan di kode.”

### “Kenapa laporan petugas harus diverifikasi admin? Bukankah itu memperlambat?”

> “Justru ini kontrol kualitas. Petugas bisa keliru mengukur atau memasukkan angka. Dengan verifikasi, data yang tampil ke publik adalah data yang sudah diperiksa. Yang kami jaga adalah akurasi, karena data ini dipakai untuk keputusan pengangkutan. Prosesnya tetap cepat karena admin hanya menyetujui atau menolak, bukan menginput ulang.”

### “Bagaimana jika warga tidak punya HP atau internet?”

> “Untuk saat ini aplikasi berfokus pada kanal digital. Namun laporan juga bisa dibantu petugas atau admin. Ke depan, kami membuka kemungkinan integrasi kanal lain, misalnya laporan melalui kelurahan atau petugas lapangan.”

### “Apa bedanya admin dan superadmin?”

> “Admin menjalankan operasi harian: verifikasi monitoring, tindak lanjut laporan warga, jadwal, chat, dan rekap. Superadmin mengelola konfigurasi dan master data: akun pengguna, penugasan petugas, CRUD TPS, dan pengaturan website. Pemisahan ini mencegah konflik kepentingan.”

### “Apakah ada validasi lokasi petugas?”

> “Saat ini validasi utama adalah foto bukti dan verifikasi admin. Validasi geofencing sudah kami rancang sebagai pengembangan berikutnya, tetapi belum kami aktifkan di versi demo ini.”

### “Apakah bisa dipakai di HP?”

> “Bisa. Antarmuka dibuat responsif, dan panel petugas memiliki navigasi khusus mobile. Untuk pengalaman terbaik, petugas lapangan tetap disarankan memakai ponsel dengan kamera untuk scan QR.”

### “Apakah aplikasi sudah di-deploy?”

> “Backend dapat dijalankan di Railway atau Vercel, dan frontend sebagai SPA. Database dapat memakai MySQL lokal atau cloud seperti Aiven. Untuk presentasi ini kami menjalankannya secara lokal agar demo lebih stabil.”

### “Apa tantangan terbesar saat membuat aplikasi ini?”

> “Menyatukan alur data antar-role. Misalnya, setoran warga tidak boleh langsung menambah poin sebelum petugas menimbang, dan monitoring petugas tidak boleh langsung mengubah data publik sebelum admin memverifikasi. Jadi tantangannya bukan hanya membuat tampilan, tetapi merancang status dan hak akses yang konsisten.”

### “Apa pengembangan selanjutnya?”

> “Geofencing, ekspor PDF/Excel, notifikasi otomatis untuk TPS kritis, heatmap kepadatan sampah, dan optimalisasi performa peta untuk data yang lebih besar.”

---

## 6. Rencana Cadangan Saat Demo

| Masalah | Tindakan |
|---|---|
| Backend tidak merespons | Cek `http://localhost:8000/health`, lihat terminal, restart `.\start.ps1`. Sambil menunggu, lanjutkan dengan screenshot. |
| Database tidak terhubung | Pastikan MySQL/Laragon berjalan. Jika memakai cloud, cek `DATABASE_URL` dan `ca.pem`. |
| Peta tidak muncul | Leaflet membutuhkan internet untuk tile OpenStreetMap. Gunakan screenshot peta cadangan. |
| Login gagal | Pastikan akun demo benar. Jika backend mati, frontend menyediakan fallback akun demo (lihat README), tetapi **jangan diandalkan sebagai demo utama**. |
| Data demo kosong | Gunakan data yang sudah disiapkan. Jangan mengisi data baru di depan audiens kecuali memang bagian dari demo. |
| Halaman putih/error | Refresh. Jika tetap, buka tab cadangan yang sudah disiapkan. Jangan debugging di depan audiens. |
| Waktu habis | Lewati bagian bertanda opsional. Langsung ke admin verifikasi dan penutup. |

---

## 7. Yang Sudah Ada vs Yang Masih Roadmap

Sampaikan dengan jujur jika ditanya. Ini justru menunjukkan pemahaman.

### Sudah diimplementasikan

- Peta TPS interaktif dengan filter status dan pencarian.
- Laporan warga tanpa login + pelacakan berdasarkan nomor HP.
- Registrasi warga dengan OTP email dan reset password.
- Dashboard warga: poin, setoran, jadwal, TPS sekitar.
- Setoran sampah dan penukaran reward e-wallet.
- QR permanen rumah warga.
- Scan QR oleh petugas, timbang, foto bukti, dan estimasi poin.
- Monitoring kapasitas TPS oleh petugas + verifikasi admin + riwayat verifikasi.
- Panel admin: dashboard, peta, laporan warga, jadwal, chat, rekap.
- Panel superadmin: pengguna, petugas, TPS, jadwal, laporan, pengaturan.
- Live chat warga–admin via WebSocket.
- RBAC, JWT + refresh token, auto-logout warga.

### Roadmap / belum aktif di demo

- Validasi geofencing petugas TPS.
- Ekspor laporan PDF/XLSX.
- Notifikasi otomatis/push untuk TPS kritis.
- Heatmap spasial kepadatan sampah.
- Integrasi kanal laporan non-digital.
- Optimalisasi peta untuk dataset besar.

---

## 8. Glosarium Singkat

| Istilah | Arti |
|---|---|
| **TPS** | Tempat Penampungan Sementara |
| **DLH** | Dinas Lingkungan Hidup |
| **Web-GIS** | Sistem informasi geografis berbasis web |
| **OSM** | OpenStreetMap, penyedia peta terbuka |
| **RBAC** | Role-Based Access Control, hak akses berdasarkan peran |
| **JWT** | JSON Web Token, token autentikasi |
| **WebSocket** | Koneksi dua arah untuk chat real-time |
| **OTP** | One-Time Password, kode sekali pakai |
| **SPA** | Single Page Application |

---

## 9. Catatan untuk Kedua Pembicara

1. **Jangan membaca script kata per kata.** Gunakan sebagai panduan; lihat audiens, bukan layar.
2. **Satu orang demo, satu orang berbicara** saat pergantian agar tidak saling menimpa.
3. **Sebutkan nama fitur sambil menunjuk layar.** Audiens perlu tahu apa yang harus dilihat.
4. **Beri jeda 1–2 detik setelah klik** agar perubahan layar terlihat.
5. **Jika ada error, tetap tenang.** “Baik, karena koneksi sedang lambat, saya lanjutkan dengan tampilan cadangan” lebih baik daripada panik.
6. **Tutup dengan kalimat yang tegas**, bukan “sekian dan terima kasih” saja. Ulangi nilai utama: data terverifikasi, satu alur, banyak peran.
7. **Bagi tugas menjawab:** P1 untuk pertanyaan produk/warga/landing; P2 untuk teknis/backend/admin. Jika tidak tahu, akui dan tawarkan untuk didiskusikan setelah sesi.
