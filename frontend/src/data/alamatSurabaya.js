/**
 * Data saran alamat rumah warga Kota Surabaya.
 *
 * Sumber: nama jalan pada data TPS Surabaya (frontend/src/data/tpsSurabayaData.js)
 * ditambah daftar jalan utama per kecamatan. Dipakai oleh komponen
 * AlamatInput untuk fitur "suggest" saat warga mendaftar.
 *
 * Catatan: daftar ini opsional untuk dibaca manual oleh pengguna — warga tetap
 * bisa mengetik alamat lengkap sendiri (termasuk nomor rumah, RT, dan RW).
 */

export const JALAN_SURABAYA = [
  { nama: "Jl. Asemrowo", kecamatan: "Asemrowo" },
  { nama: "Jl. Genting Tambak Dalam", kecamatan: "Asemrowo" },
  { nama: "Jl. Greges", kecamatan: "Asemrowo" },
  { nama: "Jl. Raya Kalianak", kecamatan: "Asemrowo" },
  { nama: "Jl. Tambak Dalem", kecamatan: "Asemrowo" },
  { nama: "Jl. Tambak Langon", kecamatan: "Asemrowo" },
  { nama: "Jl. Kandangan", kecamatan: "Benowo" },
  { nama: "Jl. Kendung", kecamatan: "Benowo" },
  { nama: "Jl. Klakah Rejo", kecamatan: "Benowo" },
  { nama: "Jl. Raya Kendung Benowo", kecamatan: "Benowo" },
  { nama: "Jl. Raya Tengger", kecamatan: "Benowo" },
  { nama: "Jl. Romokalisari", kecamatan: "Benowo" },
  { nama: "Jl. Sememi", kecamatan: "Benowo" },
  { nama: "Jl. Sememi Jaya", kecamatan: "Benowo" },
  { nama: "Jl. Tambak Oso Wilangon", kecamatan: "Benowo" },
  { nama: "Jl. Babatan Dupak", kecamatan: "Bubutan" },
  { nama: "Jl. Blauran", kecamatan: "Bubutan" },
  { nama: "Jl. Bubutan", kecamatan: "Bubutan" },
  { nama: "Jl. Demak Kalibutuh", kecamatan: "Bubutan" },
  { nama: "Jl. Dupak", kecamatan: "Bubutan" },
  { nama: "Jl. Kalibutuh", kecamatan: "Bubutan" },
  { nama: "Jl. Kebonrojo", kecamatan: "Bubutan" },
  { nama: "Jl. Penghela", kecamatan: "Bubutan" },
  { nama: "Jl. Pringadi", kecamatan: "Bubutan" },
  { nama: "Jl. Sulung Kali", kecamatan: "Bubutan" },
  { nama: "Jl. Tembok Dukuh", kecamatan: "Bubutan" },
  { nama: "Jl. Bulak Jaya", kecamatan: "Bulak" },
  { nama: "Jl. Kedung Cowek", kecamatan: "Bulak" },
  { nama: "Jl. Memet Sastro Wirya", kecamatan: "Bulak" },
  { nama: "Jl. Nambangan", kecamatan: "Bulak" },
  { nama: "Jl. Sukolilo", kecamatan: "Bulak" },
  { nama: "Jl. Tambak Deres", kecamatan: "Bulak" },
  { nama: "Jl. Golf V", kecamatan: "Dukuh Pakis" },
  { nama: "Jl. Jogoloyo", kecamatan: "Dukuh Pakis" },
  { nama: "Jl. Dukuh Menanggal", kecamatan: "Gayungan" },
  { nama: "Jl. Gayung Kebonsari", kecamatan: "Gayungan" },
  { nama: "Jl. Gayung Kebonsari 8", kecamatan: "Gayungan" },
  { nama: "Jl. Gayung Sari", kecamatan: "Gayungan" },
  { nama: "Jl. Gayungsari", kecamatan: "Gayungan" },
  { nama: "Jl. Gayungsari 1", kecamatan: "Gayungan" },
  { nama: "Jl. Gayungsari 4", kecamatan: "Gayungan" },
  { nama: "Jl. Ketintang", kecamatan: "Gayungan" },
  { nama: "Jl. Ketintang Seraten", kecamatan: "Gayungan" },
  { nama: "Jl. Menanggal", kecamatan: "Gayungan" },
  { nama: "Jl. Siwalankerto", kecamatan: "Gayungan" },
  { nama: "Jl. Anggrek", kecamatan: "Genteng" },
  { nama: "Jl. Basuki Rahmat", kecamatan: "Genteng" },
  { nama: "Jl. Embong Malang", kecamatan: "Genteng" },
  { nama: "Jl. Genteng Besar", kecamatan: "Genteng" },
  { nama: "Jl. Genteng Kali", kecamatan: "Genteng" },
  { nama: "Jl. Kayon", kecamatan: "Genteng" },
  { nama: "Jl. Makam Peneleh", kecamatan: "Genteng" },
  { nama: "Jl. Pemuda", kecamatan: "Genteng" },
  { nama: "Jl. Peneleh", kecamatan: "Genteng" },
  { nama: "Jl. Praban", kecamatan: "Genteng" },
  { nama: "Jl. Simpang Dukuh", kecamatan: "Genteng" },
  { nama: "Jl. Tunjungan", kecamatan: "Genteng" },
  { nama: "Jl. Walikota Mustajab", kecamatan: "Genteng" },
  { nama: "Jl. Airlangga", kecamatan: "Gubeng" },
  { nama: "Jl. Barata Jaya XXVII", kecamatan: "Gubeng" },
  { nama: "Jl. Bratang Binangun", kecamatan: "Gubeng" },
  { nama: "Jl. Dharmahusada II", kecamatan: "Gubeng" },
  { nama: "Jl. Dharmawangsa", kecamatan: "Gubeng" },
  { nama: "Jl. Gubeng Kertajaya", kecamatan: "Gubeng" },
  { nama: "Jl. Kalibokor", kecamatan: "Gubeng" },
  { nama: "Jl. Kaliwaron", kecamatan: "Gubeng" },
  { nama: "Jl. Kangean", kecamatan: "Gubeng" },
  { nama: "Jl. Karang Menjangan", kecamatan: "Gubeng" },
  { nama: "Jl. Manyar", kecamatan: "Gubeng" },
  { nama: "Jl. Menur", kecamatan: "Gubeng" },
  { nama: "Jl. Mojoarum", kecamatan: "Gubeng" },
  { nama: "Jl. Pasar Pucang Anom", kecamatan: "Gubeng" },
  { nama: "Jl. Srikana", kecamatan: "Gubeng" },
  { nama: "Jl. Gunung Anyar", kecamatan: "Gunung Anyar" },
  { nama: "Jl. Raya Gunung Anyar", kecamatan: "Gunung Anyar" },
  { nama: "Jl. Rungkut Menanggal", kecamatan: "Gunung Anyar" },
  { nama: "Jl. Tambak Medokan", kecamatan: "Gunung Anyar" },
  { nama: "Jl. Wiguna Timur", kecamatan: "Gunung Anyar" },
  { nama: "Jl. Jambangan", kecamatan: "Jambangan" },
  { nama: "Jl. Jambangan Baru", kecamatan: "Jambangan" },
  { nama: "Jl. Karah", kecamatan: "Jambangan" },
  { nama: "Jl. Kebonsari", kecamatan: "Jambangan" },
  { nama: "Jl. Pagesangan", kecamatan: "Jambangan" },
  { nama: "Jl. Bumi Marinir", kecamatan: "Karang Pilang" },
  { nama: "Jl. Gunung Sari", kecamatan: "Karang Pilang" },
  { nama: "Jl. Gunung Sari Indah", kecamatan: "Karang Pilang" },
  { nama: "Jl. Kebraon", kecamatan: "Karang Pilang" },
  { nama: "Jl. Kedurus", kecamatan: "Karang Pilang" },
  { nama: "Jl. Mastrip", kecamatan: "Karang Pilang" },
  { nama: "Jl. Raya Karang Pilang", kecamatan: "Karang Pilang" },
  { nama: "Jl. Warugunung", kecamatan: "Karang Pilang" },
  { nama: "Jl. Bulak Banteng", kecamatan: "Kenjeran" },
  { nama: "Jl. Bulak Banteng Skl", kecamatan: "Kenjeran" },
  { nama: "Jl. Bulak Banteng Timur", kecamatan: "Kenjeran" },
  { nama: "Jl. Kenjeran", kecamatan: "Kenjeran" },
  { nama: "Jl. Platuk", kecamatan: "Kenjeran" },
  { nama: "Jl. Sidotopo Wetan", kecamatan: "Kenjeran" },
  { nama: "Jl. Sidotopo Wetan Indah I", kecamatan: "Kenjeran" },
  { nama: "Jl. Tambak Wedi", kecamatan: "Kenjeran" },
  { nama: "Jl. Tanah Kali Kedinding", kecamatan: "Kenjeran" },
  { nama: "Jl. Alun-alun Bangun Sari", kecamatan: "Krembangan" },
  { nama: "Jl. Dupak Bandarejo I", kecamatan: "Krembangan" },
  { nama: "Jl. Gresik", kecamatan: "Krembangan" },
  { nama: "Jl. Ikan Mungsing", kecamatan: "Krembangan" },
  { nama: "Jl. Krembangan Barat", kecamatan: "Krembangan" },
  { nama: "Jl. Perak Timur", kecamatan: "Krembangan" },
  { nama: "Jl. Rajawali", kecamatan: "Krembangan" },
  { nama: "Jl. Tanjung Perak", kecamatan: "Krembangan" },
  { nama: "Jl. Tanjung Sadari", kecamatan: "Krembangan" },
  { nama: "Jl. Bangkingan", kecamatan: "Lakarsantri" },
  { nama: "Jl. Jeruk", kecamatan: "Lakarsantri" },
  { nama: "Jl. Lakarsantri", kecamatan: "Lakarsantri" },
  { nama: "Jl. Lidah", kecamatan: "Lakarsantri" },
  { nama: "Jl. Lidah Kulon", kecamatan: "Lakarsantri" },
  { nama: "Jl. Lidah Wetan", kecamatan: "Lakarsantri" },
  { nama: "Jl. Puri Lidah Kulon", kecamatan: "Lakarsantri" },
  { nama: "Jl. Raya Lakarsantri", kecamatan: "Lakarsantri" },
  { nama: "Jl. Sumur Welut", kecamatan: "Lakarsantri" },
  { nama: "Jl. Dukuh Sutorejo", kecamatan: "Mulyorejo" },
  { nama: "Jl. Kalijudan", kecamatan: "Mulyorejo" },
  { nama: "Jl. Manyar Kertoarjo", kecamatan: "Mulyorejo" },
  { nama: "Jl. Mulyorejo", kecamatan: "Mulyorejo" },
  { nama: "Jl. Sutorejo", kecamatan: "Mulyorejo" },
  { nama: "Jl. Wisma Permai", kecamatan: "Mulyorejo" },
  { nama: "Jl. Wisma Permai III", kecamatan: "Mulyorejo" },
  { nama: "Jl. Indrapura", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Kalimas", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Kalimas Baru", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Kebalen", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Kebalen Timur", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Kembang Jepun", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Pabean", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Perak Barat", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Pesapen Kali", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Semut Kali", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Teluk Kumai", kecamatan: "Pabean Cantian" },
  { nama: "Jl. Babat Jerawat", kecamatan: "Pakal" },
  { nama: "Jl. Raya Babat Jerawat", kecamatan: "Pakal" },
  { nama: "Jl. Raya Benowo", kecamatan: "Pakal" },
  { nama: "Jl. Raya Pakal", kecamatan: "Pakal" },
  { nama: "Jl. Raya Sememi", kecamatan: "Pakal" },
  { nama: "Jl. Sumber Rejo", kecamatan: "Pakal" },
  { nama: "Jl. Tambak Dono", kecamatan: "Pakal" },
  { nama: "Jl. Kali Rungkut", kecamatan: "Rungkut" },
  { nama: "Jl. Kedung Baruk", kecamatan: "Rungkut" },
  { nama: "Jl. Kendalsari", kecamatan: "Rungkut" },
  { nama: "Jl. Medokan Ayu", kecamatan: "Rungkut" },
  { nama: "Jl. Pandugo", kecamatan: "Rungkut" },
  { nama: "Jl. Pasar Rungkut Kidul", kecamatan: "Rungkut" },
  { nama: "Jl. Raya Medokan Ayu", kecamatan: "Rungkut" },
  { nama: "Jl. Raya Rungkut", kecamatan: "Rungkut" },
  { nama: "Jl. Raya Wonorejo", kecamatan: "Rungkut" },
  { nama: "Jl. Rungkut Asri", kecamatan: "Rungkut" },
  { nama: "Jl. Rungkut Asri Timur MERR", kecamatan: "Rungkut" },
  { nama: "Jl. Rungkut Industri", kecamatan: "Rungkut" },
  { nama: "Jl. Rungkut Kidul", kecamatan: "Rungkut" },
  { nama: "Jl. Rungkut Mejoyo", kecamatan: "Rungkut" },
  { nama: "Jl. Bringin", kecamatan: "Sambikerep" },
  { nama: "Jl. Jelidro", kecamatan: "Sambikerep" },
  { nama: "Jl. Jelidro/Sambikerep", kecamatan: "Sambikerep" },
  { nama: "Jl. Lempung Sari", kecamatan: "Sambikerep" },
  { nama: "Jl. Lontar", kecamatan: "Sambikerep" },
  { nama: "Jl. Made", kecamatan: "Sambikerep" },
  { nama: "Jl. Raya Kuwukan Sambikerep", kecamatan: "Sambikerep" },
  { nama: "Jl. Raya Sambikerep", kecamatan: "Sambikerep" },
  { nama: "Jl. Banyu Urip", kecamatan: "Sawahan" },
  { nama: "Jl. Bukit Barisan", kecamatan: "Sawahan" },
  { nama: "Jl. Kembang Kuning", kecamatan: "Sawahan" },
  { nama: "Jl. Kupang", kecamatan: "Sawahan" },
  { nama: "Jl. Merapi", kecamatan: "Sawahan" },
  { nama: "Jl. Petemon", kecamatan: "Sawahan" },
  { nama: "Jl. Petemon Kuburan", kecamatan: "Sawahan" },
  { nama: "Jl. Putat", kecamatan: "Sawahan" },
  { nama: "Jl. Putat Jaya", kecamatan: "Sawahan" },
  { nama: "Jl. Sawahan", kecamatan: "Sawahan" },
  { nama: "Jl. Simo Katrungan", kecamatan: "Sawahan" },
  { nama: "Jl. Ampel", kecamatan: "Semampir" },
  { nama: "Jl. Jati Purwo", kecamatan: "Semampir" },
  { nama: "Jl. Jati Srono", kecamatan: "Semampir" },
  { nama: "Jl. Mrutu Kalianyar", kecamatan: "Semampir" },
  { nama: "Jl. Nyamplungan", kecamatan: "Semampir" },
  { nama: "Jl. Pegirian", kecamatan: "Semampir" },
  { nama: "Jl. Sidotopo", kecamatan: "Semampir" },
  { nama: "Jl. Wonokusumo", kecamatan: "Semampir" },
  { nama: "Jl. Wonokusumo Kidul", kecamatan: "Semampir" },
  { nama: "Jl. Bunguran", kecamatan: "Simokerto" },
  { nama: "Jl. Kapasan", kecamatan: "Simokerto" },
  { nama: "Jl. Pasar Kapasan", kecamatan: "Simokerto" },
  { nama: "Jl. Pecindilan", kecamatan: "Simokerto" },
  { nama: "Jl. Simokerto", kecamatan: "Simokerto" },
  { nama: "Jl. Simolawang", kecamatan: "Simokerto" },
  { nama: "Jl. Tambak Rejo", kecamatan: "Simokerto" },
  { nama: "Jl. Arif Rahman Hakim", kecamatan: "Sukolilo" },
  { nama: "Jl. Gebang Putih", kecamatan: "Sukolilo" },
  { nama: "Jl. Klampis Ngasem", kecamatan: "Sukolilo" },
  { nama: "Jl. Medokan Semampir", kecamatan: "Sukolilo" },
  { nama: "Jl. Semolowaru", kecamatan: "Sukolilo" },
  { nama: "Jl. Darmo Permai", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Darmo Permai Indah", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Darmo Permai Timur", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Dupak Rukun", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Pasar Modern", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Simo Hilir", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Simo Mulyo", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Simpang Darmo Permai Utara", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Sukomanunggal", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Sumberejo", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Tanjungsari", kecamatan: "Sukomanunggal" },
  { nama: "Jl. Belahan", kecamatan: "Tambaksari" },
  { nama: "Jl. Bogen", kecamatan: "Tambaksari" },
  { nama: "Jl. Gubeng Masjid", kecamatan: "Tambaksari" },
  { nama: "Jl. Kapas Krampung", kecamatan: "Tambaksari" },
  { nama: "Jl. Karang Gayam", kecamatan: "Tambaksari" },
  { nama: "Jl. Pacar Keling III", kecamatan: "Tambaksari" },
  { nama: "Jl. Tambaksari", kecamatan: "Tambaksari" },
  { nama: "Jl. Balongsari", kecamatan: "Tandes" },
  { nama: "Jl. Balongsari Taman", kecamatan: "Tandes" },
  { nama: "Jl. Darmo Indah Barat", kecamatan: "Tandes" },
  { nama: "Jl. Manukan", kecamatan: "Tandes" },
  { nama: "Jl. Manukan Kulon", kecamatan: "Tandes" },
  { nama: "Jl. Manukan Telaga", kecamatan: "Tandes" },
  { nama: "Jl. Raya Tandes", kecamatan: "Tandes" },
  { nama: "Jl. Sikatan", kecamatan: "Tandes" },
  { nama: "Jl. Simpang Darmo Permai", kecamatan: "Tandes" },
  { nama: "Jl. Tandes", kecamatan: "Tandes" },
  { nama: "Jl. Tandes Lor", kecamatan: "Tandes" },
  { nama: "Jl. Dinoyo", kecamatan: "Tegalsari" },
  { nama: "Jl. Dr. Soetomo", kecamatan: "Tegalsari" },
  { nama: "Jl. Kedondong", kecamatan: "Tegalsari" },
  { nama: "Jl. Kedung Anyar", kecamatan: "Tegalsari" },
  { nama: "Jl. Kedungdoro", kecamatan: "Tegalsari" },
  { nama: "Jl. Keputran", kecamatan: "Tegalsari" },
  { nama: "Jl. Keputran Selatan", kecamatan: "Tegalsari" },
  { nama: "Jl. Kusuma Bangsa", kecamatan: "Tegalsari" },
  { nama: "Jl. Pandegiling", kecamatan: "Tegalsari" },
  { nama: "Jl. Taman Ketampon", kecamatan: "Tegalsari" },
  { nama: "Jl. Tegalsari", kecamatan: "Tegalsari" },
  { nama: "Jl. Wonorejo III", kecamatan: "Tegalsari" },
  { nama: "Jl. Kendangsari", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Kutisari", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Kutisari Indah", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Raya Kendangsari", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Raya Prapen", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Raya Tenggilis", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Tenggilis Mejoyo", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Tenggilis Utara", kecamatan: "Tenggilis Mejoyo" },
  { nama: "Jl. Babatan", kecamatan: "Wiyung" },
  { nama: "Jl. Babatan Indah", kecamatan: "Wiyung" },
  { nama: "Jl. Bumi Tamara", kecamatan: "Wiyung" },
  { nama: "Jl. Karangan", kecamatan: "Wiyung" },
  { nama: "Jl. Balas Klumprik", kecamatan: "Wiyung" },
  { nama: "Jl. Menganti", kecamatan: "Wiyung" },
  { nama: "Jl. Menganti Karangan", kecamatan: "Wiyung" },
  { nama: "Jl. Wiyung", kecamatan: "Wiyung" },
  { nama: "Jl. Bendul Merisi Selatan", kecamatan: "Wonocolo" },
  { nama: "Jl. Bendul Merisi", kecamatan: "Wonocolo" },
  { nama: "Jl. Jemur Ngawinan", kecamatan: "Wonocolo" },
  { nama: "Jl. Jemur Sari", kecamatan: "Wonocolo" },
  { nama: "Jl. Margorejo", kecamatan: "Wonocolo" },
  { nama: "Jl. Prapen", kecamatan: "Wonocolo" },
  { nama: "Jl. Raya Prapen Sisi Barat", kecamatan: "Wonocolo" },
  { nama: "Jl. Raya Wonocolo", kecamatan: "Wonocolo" },
  { nama: "Jl. Bratang Lapangan", kecamatan: "Wonokromo" },
  { nama: "Jl. Darmo", kecamatan: "Wonokromo" },
  { nama: "Jl. Gunungsari", kecamatan: "Wonokromo" },
  { nama: "Jl. Jagir", kecamatan: "Wonokromo" },
  { nama: "Jl. Jetis Kulon", kecamatan: "Wonokromo" },
  { nama: "Jl. Joyoboyo", kecamatan: "Wonokromo" },
  { nama: "Jl. Joyoboyo Gunungsari", kecamatan: "Wonokromo" },
  { nama: "Jl. Ngagel", kecamatan: "Wonokromo" },
  { nama: "Jl. Ngagel Dadi III", kecamatan: "Wonokromo" },
  { nama: "Jl. Wonoboyo", kecamatan: "Wonokromo" },
  { nama: "Jl. Wonokromo", kecamatan: "Wonokromo" },
  { nama: "Jl. Wonosari", kecamatan: "Wonokromo" },
];

/** Normalisasi teks untuk pencocokan: huruf kecil, tanpa tanda baca, spasi rapi. */
export function normalisasiJalan(teks) {
  return String(teks || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Buang awalan "jl"/"jalan" agar "jl. tunjungan" dan "tunjungan" sama-sama cocok. */
function intiJalan(teks) {
  return normalisasiJalan(teks).replace(/^(jl|jalan)\s+/, "");
}

/**
 * Cari saran nama jalan Surabaya.
 *
 * @param {string} query Kata kunci yang diketik warga.
 * @param {string} [kecamatan] Batasi saran ke kecamatan tertentu (opsional).
 * @param {number} [limit] Jumlah saran maksimal.
 * @returns {{nama: string, kecamatan: string}[]}
 */
export function cariJalanSurabaya(query = "", kecamatan = "", limit = 8) {
  const q = intiJalan(query);
  const kec = normalisasiJalan(kecamatan);
  const dalamKecamatan = kec ? filterKecamatan(kec) : JALAN_SURABAYA;
  // Jika kecamatan tidak punya data, tetap cari di seluruh Surabaya.
  const pool = dalamKecamatan.length > 0 ? dalamKecamatan : JALAN_SURABAYA;

  if (!q) {
    return pool.slice(0, limit);
  }

  const skor = (jalan) => {
    const inti = intiJalan(jalan.nama);
    if (inti === q) return 0;
    if (inti.startsWith(q)) return 1;
    if (inti.split(" ").some((kata) => kata.startsWith(q))) return 2;
    if (inti.includes(q)) return 3;
    return 99;
  };

  return pool
    .map((jalan) => ({ jalan, nilai: skor(jalan) }))
    .filter((item) => item.nilai < 99)
    .sort(
      (a, b) =>
        a.nilai - b.nilai ||
        a.jalan.nama.localeCompare(b.jalan.nama, "id"),
    )
    .slice(0, limit)
    .map((item) => item.jalan);
}

function filterKecamatan(kec) {
  return JALAN_SURABAYA.filter(
    (jalan) => normalisasiJalan(jalan.kecamatan) === kec,
  );
}
