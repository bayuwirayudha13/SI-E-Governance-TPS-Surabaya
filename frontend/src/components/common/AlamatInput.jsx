import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { cariJalanSurabaya } from "../../data/alamatSurabaya";
import { suggestAlamat } from "../../api/alamat";
import "./AlamatInput.css";

const MIN_KARAKTER = 2;
const MIN_ONLINE = 3;
const JEDA_ONLINE_MS = 350;
const MAKS_SARAN = 8;

/** Normalisasi teks untuk membandingkan/mendeduplikasi nama alamat. */
function normalAlamat(teks) {
  return String(teks || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Sorot bagian nama jalan yang cocok dengan kata kunci pencarian. */
function sorotCocok(teks, kataKunci) {
  const kunci = String(kataKunci || "").trim();
  if (!kunci) return teks;

  const posisi = teks.toLowerCase().indexOf(kunci.toLowerCase());
  if (posisi === -1) return teks;

  return (
    <>
      {teks.slice(0, posisi)}
      <mark className="alamat-suggest-mark">
        {teks.slice(posisi, posisi + kunci.length)}
      </mark>
      {teks.slice(posisi + kunci.length)}
    </>
  );
}

function keteranganWilayah(jalan) {
  if (jalan.sumber === "geoapify") {
    const bagian = [jalan.kelurahan, jalan.kecamatan && `Kec. ${jalan.kecamatan}`]
      .filter(Boolean)
      .join(", ");
    return bagian
      ? `${bagian}, ${jalan.kota || "Surabaya"}`
      : jalan.kota || "Surabaya";
  }
  return jalan.kecamatan
    ? `Kecamatan ${jalan.kecamatan}, Surabaya`
    : "Surabaya";
}

/**
 * Input alamat rumah dengan saran (suggest) alamat di Kota Surabaya.
 *
 * - Saran lokal (nama jalan) tampil instan tanpa internet.
 * - Saran online dari Geoapify (via backend) muncul menyusul dan bisa
 *   mengisi kecamatan + kelurahan otomatis.
 * - Tetap input teks biasa: warga boleh mengetik alamat lengkap sendiri.
 */
export default function AlamatInput({
  id = "alamatRumah",
  value = "",
  onChange,
  onSelect,
  kecamatan = "",
  placeholder = "contoh: Jl. Melati No. 12 RT 01/RW 02",
  required = false,
  autoComplete = "street-address",
  aktifkanOnline = true,
}) {
  const [terbuka, setTerbuka] = useState(false);
  const [indeksAktif, setIndeksAktif] = useState(-1);

  const [saranOnline, setSaranOnline] = useState([]);
  const [memuatOnline, setMemuatOnline] = useState(false);
  const [onlineTersedia, setOnlineTersedia] = useState(false);

  // True tepat setelah warga memilih saran. Dropdown ditutup sampai warga
  // mulai mengetik lagi (supaya tidak langsung terbuka kembali).
  const [baruDipilih, setBaruDipilih] = useState(false);

  const wrapperRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const teks = String(value || "").trim();

  // Nama jalan lokal tidak ditawarkan lagi jika warga sudah menulis nomor,
  // supaya nomor rumah yang diketik tidak tertimpa saat memilih saran.
  const adaNomor = /[0-9]/.test(teks);

  // ---------- Saran lokal (instan, tanpa request) ----------
  const saranLokal = useMemo(() => {
    if (adaNomor) return [];
    if (!teks && !kecamatan) return [];

    return cariJalanSurabaya(teks, kecamatan, MAKS_SARAN + 1)
      .filter((jalan) => jalan.nama.toLowerCase() !== teks.toLowerCase())
      .slice(0, MAKS_SARAN);
  }, [teks, kecamatan, adaNomor]);

  // ---------- Saran online (Geoapify via backend) ----------
  const permintaanRef = useRef(0);

  useEffect(() => {
    if (
      !aktifkanOnline ||
      baruDipilih ||
      teks.length < MIN_ONLINE
    ) {
      return;
    }

    const idPermintaan = ++permintaanRef.current;
    const pembatal = new AbortController();

    const timer = setTimeout(async () => {
      setMemuatOnline(true);
      try {
        const data = await suggestAlamat(teks, {
          kecamatan,
          limit: MAKS_SARAN,
          signal: pembatal.signal,
        });
        if (idPermintaan !== permintaanRef.current) return;
        setSaranOnline(data.items);
        setOnlineTersedia(Boolean(data.meta?.online_tersedia));
      } catch {
        if (idPermintaan === permintaanRef.current) setSaranOnline([]);
      } finally {
        if (idPermintaan === permintaanRef.current) setMemuatOnline(false);
      }
    }, JEDA_ONLINE_MS);

    return () => {
      permintaanRef.current += 1;
      clearTimeout(timer);
      pembatal.abort();
      setMemuatOnline(false);
    };
  }, [teks, kecamatan, aktifkanOnline, baruDipilih]);

  // ---------- Gabungkan: online lebih dulu, lalu lokal ----------
  const saran = useMemo(() => {
    const hasil = [];
    const terpakai = new Set();
    const teksNormal = normalAlamat(teks);

    const tambah = (jalan) => {
      const nama = jalan.nama || jalan.alamat || "";
      const kunci = normalAlamat(nama);
      if (!kunci || terpakai.has(kunci)) return;
      // Abaikan saran yang justru memotong alamat yang sudah diketik.
      if (teksNormal.startsWith(kunci)) return;
      terpakai.add(kunci);
      hasil.push(jalan);
    };

    saranOnline.forEach(tambah);
    saranLokal.forEach(tambah);

    return hasil.slice(0, MAKS_SARAN);
  }, [saranOnline, saranLokal, teks]);

  const belumDikonfirmasi = !baruDipilih;
  const adaIsi =
    belumDikonfirmasi &&
    (saran.length > 0 ||
      memuatOnline ||
      teks.length === 0 ||
      teks.length >= MIN_KARAKTER);

  const tampil = terbuka && adaIsi;

  // Indeks yang valid untuk daftar saran saat ini.
  const indeksTerpilih =
    indeksAktif >= 0 && indeksAktif < saran.length ? indeksAktif : -1;

  // Tutup dropdown saat klik di luar area input.
  useEffect(() => {
    const handleKlikLuar = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setTerbuka(false);
        setIndeksAktif(-1);
      }
    };
    document.addEventListener("mousedown", handleKlikLuar);
    return () => document.removeEventListener("mousedown", handleKlikLuar);
  }, []);

  // Pastikan item yang disorot tetap terlihat saat navigasi pakai keyboard.
  useEffect(() => {
    if (indeksTerpilih < 0 || !listRef.current) return;
    const aktif = listRef.current.querySelector('[data-active="true"]');
    if (aktif) aktif.scrollIntoView({ block: "nearest" });
  }, [indeksTerpilih]);

  const pilihJalan = (jalan) => {
    const alamat = jalan.alamat || jalan.nama || "";
    onChange?.(alamat);
    onSelect?.(jalan);
    setBaruDipilih(true);
    setSaranOnline([]);
    setMemuatOnline(false);
    setTerbuka(false);
    setIndeksAktif(-1);
  };

  const handleChange = (e) => {
    const nilai = e.target.value;
    onChange?.(nilai);
    setBaruDipilih(false);
    setTerbuka(true);
    setIndeksAktif(-1);

    // Query terlalu pendek: buang hasil online lama agar tidak menyesatkan.
    if (String(nilai).trim().length < MIN_ONLINE) {
      setSaranOnline([]);
      setMemuatOnline(false);
    }
  };

  const handleKeyDown = (e) => {
    if (!tampil || saran.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndeksAktif((indeksTerpilih + 1) % saran.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndeksAktif(
        indeksTerpilih <= 0 ? saran.length - 1 : indeksTerpilih - 1,
      );
    } else if (e.key === "Enter" && indeksTerpilih >= 0) {
      e.preventDefault();
      pilihJalan(saran[indeksTerpilih]);
    } else if (e.key === "Escape") {
      setTerbuka(false);
      setIndeksAktif(-1);
    }
  };

  return (
    <div className="alamat-input-wrap" ref={wrapperRef}>
      <input
        id={id}
        type="text"
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={() => setTerbuka(true)}
        onKeyDown={handleKeyDown}
        className="form-input alamat-input-field"
        autoComplete={autoComplete}
        role="combobox"
        aria-expanded={tampil}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          indeksTerpilih >= 0 ? `${listId}-item-${indeksTerpilih}` : undefined
        }
      />

      {tampil && (
        <div className="alamat-suggest" id={listId} role="listbox">
          <div className="alamat-suggest-header">
            <span>Saran Alamat Surabaya</span>
            {kecamatan && (
              <span className="alamat-suggest-scope">{kecamatan}</span>
            )}
          </div>

          <div className="alamat-suggest-scroll" ref={listRef}>
            {memuatOnline && (
              <div className="alamat-suggest-loading" aria-live="polite">
                <span className="alamat-suggest-spinner" aria-hidden="true" />
                Mencari alamat di Surabaya…
              </div>
            )}

            {saran.length > 0 ? (
              saran.map((jalan, index) => (
                <button
                  key={`${jalan.sumber || "lokal"}-${jalan.nama}-${jalan.kecamatan || ""}`}
                  type="button"
                  id={`${listId}-item-${index}`}
                  className="alamat-suggest-item"
                  data-active={index === indeksTerpilih}
                  role="option"
                  aria-selected={index === indeksTerpilih}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setIndeksAktif(index)}
                  onClick={() => pilihJalan(jalan)}
                >
                  <span className="alamat-suggest-pin" aria-hidden="true">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
                      <circle cx="12" cy="10" r="2.4" />
                    </svg>
                  </span>

                  <span className="alamat-suggest-text">
                    <span className="alamat-suggest-name">
                      {sorotCocok(jalan.nama, teks)}
                    </span>
                    <span className="alamat-suggest-area">
                      {keteranganWilayah(jalan)}
                    </span>
                  </span>
                </button>
              ))
            ) : memuatOnline ? null : (
              <div className="alamat-suggest-empty">
                {teks.length === 0 ? (
                  <>
                    Mulai ketik nama jalan di Surabaya, contoh:{" "}
                    <em>Tunjungan</em>, <em>Darmo</em>, <em>Rungkut</em>.
                    {kecamatan
                      ? " Saran di atas sudah difokuskan ke kecamatan yang Anda pilih."
                      : ""}
                  </>
                ) : (
                  <>
                    Alamat tidak ditemukan. Tidak masalah — Anda tetap bisa
                    mengetik alamat lengkap sendiri (jalan, nomor, RT/RW).
                  </>
                )}
              </div>
            )}
          </div>

          <div className="alamat-suggest-footer">
            {onlineTersedia && saranOnline.length > 0 ? (
              <>
                Saran alamat oleh{" "}
                <a
                  href="https://www.geoapify.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Geoapify
                </a>{" "}
                · data{" "}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenStreetMap
                </a>
              </>
            ) : (
              <>
                Pilih saran untuk mengisi alamat, kecamatan, dan kelurahan
                otomatis.
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
