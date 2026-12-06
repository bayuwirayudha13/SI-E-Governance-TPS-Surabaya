import { api } from './client.js';

const toOptionalNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Normalize one TPS record from the public API.
 * TPS records are retained even when their coordinates are missing or invalid.
 */
function normalizeTpsData(backendTps) {
  if (!backendTps) return null;

  const rawLat = toOptionalNumber(backendTps.latitude);
  const rawLng = toOptionalNumber(backendTps.longitude);
  const hasValidCoordinates =
    rawLat !== null &&
    rawLng !== null &&
    rawLat >= -8.0 && rawLat <= -7.0 &&
    rawLng >= 112.0 && rawLng <= 113.0;

  const latitude = hasValidCoordinates ? rawLat : null;
  const longitude = hasValidCoordinates ? rawLng : null;
  const dayaTampungM3 = toOptionalNumber(backendTps.daya_tampung_m3);
  const persentase = toOptionalNumber(backendTps.persentase_kapasitas);
  const persentaseTersisa = toOptionalNumber(backendTps.persentase_tersisa);
  const volumeAktualM3 = toOptionalNumber(backendTps.volume_aktual_m3);
  const statusKapasitas = backendTps.status_kapasitas || null;
  const hasMonitoring =
    Boolean(backendTps.ada_monitoring_terverifikasi) || persentase !== null;
  const isInactive = backendTps.status !== 'Aktif';

  const statusColor = isInactive
    ? 'gray'
    : statusKapasitas === 'Kritis'
      ? 'red'
      : statusKapasitas === 'Waspada'
        ? 'yellow'
        : statusKapasitas === 'Aman'
          ? 'green'
          : null;
  const dotColor = isInactive
    ? '#94a3b8'
    : statusKapasitas === 'Kritis'
      ? '#ef4444'
      : statusKapasitas === 'Waspada'
        ? '#f59e0b'
        : statusKapasitas === 'Aman'
          ? '#10b981'
          : '#64748b';

  return {
    id: backendTps.id,
    nama: backendTps.nama,
    nama_lama: backendTps.nama_lama ?? null,
    lokasi: backendTps.lokasi || backendTps.kecamatan || '-',
    kecamatan: backendTps.kecamatan || '-',
    wilayahKota: backendTps.wilayah_kota || '-',
    kelurahan: backendTps.lokasi || '',
    kelurahanList: backendTps.lokasi ? [backendTps.lokasi] : [],
    lat: latitude,
    lng: longitude,
    latitude,
    longitude,
    hasValidCoordinates,
    jenisTps: backendTps.jenis_tps ?? null,
    jumlahContainer: backendTps.jumlah_container ?? null,
    dayaTampungM3,
    daya_tampung_m3: dayaTampungM3,
    kapasitasM3: dayaTampungM3,
    status: backendTps.status,
    statusColor,
    statusText: isInactive
      ? 'Nonaktif'
      : statusKapasitas || 'Data keterisian belum tersedia',
    dotColor,
    status_kapasitas: statusKapasitas,
    persentase_kapasitas: persentase,
    persentase_tersisa: persentaseTersisa,
    volume_aktual_m3: volumeAktualM3,
    volumeAktualM3,
    ada_monitoring_terverifikasi: hasMonitoring,
    adaMonitoringTerverifikasi: hasMonitoring,
    waktu_monitoring_terakhir: backendTps.waktu_monitoring_terakhir || null,
    waktuMonitoringTerakhir: backendTps.waktu_monitoring_terakhir || null,
    capacity: persentase,
    kapasitasPersen: persentase,
    jamOperasional: null,
    terakhirUpdate:
      backendTps.waktu_monitoring_terakhir ||
      backendTps.tanggal_update ||
      null,
    tanggal_update: backendTps.tanggal_update || null,
    catatan: backendTps.catatan || null,
    sumber_data: backendTps.sumber_data || null
  };
}

/** Fetch all active public TPS records from MySQL through the public API. */
export async function fetchPublicTps() {
  try {
    const response = await api.get('/api/tps/public');

    if (Array.isArray(response.data)) {
      return response.data
        .map(normalizeTpsData)
        .filter((tps) => tps !== null);
    }

    return [];
  } catch (error) {
    console.error('Error fetching public TPS:', error);
    return null;
  }
}

/** Fetch public TPS and filter by the supplied kelurahan/location text. */
export async function fetchTpsByKelurahan(kelurahanName) {
  try {
    const allTps = await fetchPublicTps();
    if (!Array.isArray(allTps) || allTps.length === 0) return [];

    const query = String(kelurahanName || '').toLowerCase();
    return allTps.filter((tps) => {
      if (tps.lokasi && tps.lokasi.toLowerCase().includes(query)) return true;
      return tps.kelurahanList.some((name) => name.toLowerCase().includes(query));
    });
  } catch (error) {
    console.error('Error fetching TPS by kelurahan:', error);
    return [];
  }
}
