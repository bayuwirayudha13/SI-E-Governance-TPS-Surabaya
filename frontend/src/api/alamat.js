import { api } from "./client";

/**
 * Ambil saran alamat dari backend (proxy Geoapify).
 *
 * Backend selalu membalas 200. Kalau API key belum diisi / kuota habis /
 * internet mati, `items` kosong dan pemanggil otomatis memakai saran lokal.
 *
 * @param {string} q Kata kunci (minimal 3 huruf).
 * @param {{kecamatan?: string, limit?: number, signal?: AbortSignal}} opsi
 * @returns {Promise<{items: object[], meta: object}>}
 */
export async function suggestAlamat(q, opsi = {}) {
  const { kecamatan = "", limit = 8, signal } = opsi;

  const { data } = await api.get("/api/wilayah/alamat/suggest", {
    params: {
      q,
      limit,
      ...(kecamatan ? { kecamatan } : {}),
    },
    signal,
  });

  return {
    items: Array.isArray(data?.items) ? data.items : [],
    meta: data?.meta || {},
  };
}
