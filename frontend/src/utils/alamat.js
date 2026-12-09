/**
 * Helper format alamat rumah warga.
 *
 * Database hanya menyimpan satu kolom `alamat_rumah`, jadi detail seperti
 * RT/RW dan patokan digabung dengan format yang konsisten:
 *
 *   "Jl. Melati No. 12, RT 03/RW 05 (depan masjid)"
 *
 * `pecahAlamat` melakukan kebalikannya supaya form edit profil bisa
 * menampilkan RT/RW/patokan sebagai input terpisah.
 */

const POLA_PATOKAN = /\s*\(([^()]*)\)\s*$/;
const POLA_RT_RW =
  /\s*,?\s*\bRT\s*(\d{1,4})\s*[./\\-]?\s*\bRW\s*(\d{1,4})\s*$/i;
const POLA_RT = /\s*,?\s*\bRT\s*(\d{1,4})\s*$/i;
const POLA_RW = /\s*,?\s*\bRW\s*(\d{1,4})\s*$/i;

/** Hanya angka, maksimal 3 digit (RT/RW di Surabaya). */
export function rapikanRtRw(nilai) {
  return String(nilai || "")
    .replace(/\D/g, "")
    .slice(0, 3);
}

/**
 * Pisahkan alamat tersimpan menjadi bagian-bagian yang bisa diedit.
 * @param {string} teks
 * @returns {{alamat: string, rt: string, rw: string, patokan: string}}
 */
export function pecahAlamat(teks) {
  let sisa = String(teks || "").trim();
  let patokan = "";

  const cocokPatokan = sisa.match(POLA_PATOKAN);
  if (cocokPatokan) {
    patokan = cocokPatokan[1].trim();
    sisa = sisa.slice(0, cocokPatokan.index).trim();
  }

  let rt = "";
  let rw = "";
  const cocokRtRw = sisa.match(POLA_RT_RW);
  if (cocokRtRw) {
    rt = cocokRtRw[1];
    rw = cocokRtRw[2];
    sisa = sisa.slice(0, cocokRtRw.index).trim();
  } else {
    const cocokRt = sisa.match(POLA_RT);
    if (cocokRt) {
      rt = cocokRt[1];
      sisa = sisa.slice(0, cocokRt.index).trim();
    } else {
      const cocokRw = sisa.match(POLA_RW);
      if (cocokRw) {
        rw = cocokRw[1];
        sisa = sisa.slice(0, cocokRw.index).trim();
      }
    }
  }

  return {
    alamat: sisa.replace(/[,\s]+$/, ""),
    rt,
    rw,
    patokan,
  };
}

/**
 * Gabungkan alamat + RT/RW + patokan menjadi satu string siap simpan.
 * Jika RT/RW atau patokan sudah diketik manual di kolom alamat, tidak akan
 * terduplikasi.
 *
 * @param {{alamat?: string, rt?: string, rw?: string, patokan?: string}} data
 * @returns {string}
 */
export function gabungAlamat(data = {}) {
  const { alamat = "", rt = "", rw = "", patokan = "" } = data;
  const terurai = pecahAlamat(alamat);

  const jalan = terurai.alamat.trim();
  const rtFinal = rapikanRtRw(rt) || terurai.rt;
  const rwFinal = rapikanRtRw(rw) || terurai.rw;

  // Isian form diutamakan; kalau kosong, pertahankan yang sudah ada di teks.
  const patokanFinal = String(patokan || "").trim() || terurai.patokan;

  const bagian = [];
  if (jalan) bagian.push(jalan);

  if (rtFinal && rwFinal) {
    bagian.push(`RT ${rtFinal}/RW ${rwFinal}`);
  } else if (rtFinal) {
    bagian.push(`RT ${rtFinal}`);
  } else if (rwFinal) {
    bagian.push(`RW ${rwFinal}`);
  }

  let hasil = bagian.join(", ");
  if (patokanFinal) {
    hasil = hasil ? `${hasil} (${patokanFinal})` : `(${patokanFinal})`;
  }

  return hasil.trim();
}

/** Batas kolom `alamat_rumah` di database. */
export const MAKS_ALAMAT = 255;
