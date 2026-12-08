import React, { useState, useEffect } from 'react';
import { fetchPublicTps } from '../api/tps';
import { API_BASE_URL } from '../api/client';

export default function TpsMapModal({ isOpen, onClose, initialReportTps }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [reportingTps, setReportingTps] = useState(null);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [tpsList, setTpsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    nama_pelapor: '',
    no_hp_pelapor: '',
    jenis_laporan: 'Penuh',
    deskripsi: ''
  });

  useEffect(() => {
    async function loadData() {
      if (!isOpen) return;
      setIsLoading(true);
      try {
        const data = await fetchPublicTps();
        if (Array.isArray(data)) {
          setTpsList(data);
        }
      } catch (err) {
        console.error('Error fetching TPS in TpsMapModal:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [isOpen]);

  // Buka langsung form laporan bila modal dipicu dari marker / detail TPS
  useEffect(() => {
    if (!isOpen) return;

    setReportSuccess(false);
    setReportError('');
    setReportLoading(false);

    if (initialReportTps) {
      setReportingTps(initialReportTps);
      setFormData({
        nama_pelapor: '',
        no_hp_pelapor: '',
        jenis_laporan: 'Penuh',
        deskripsi: ''
      });
    } else {
      setReportingTps(null);
    }
  }, [isOpen, initialReportTps]);

  if (!isOpen) return null;

  const filteredList = tpsList.filter((tps) => {
    const matchesSearch = 
      (tps.nama && tps.nama.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tps.kecamatan && tps.kecamatan.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tps.lokasi && tps.lokasi.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = 
      filterStatus === 'Semua' || 
      (filterStatus === 'Aman' && (tps.status_kapasitas === 'Aman' || tps.status === 'Hijau')) ||
      (filterStatus === 'Waspada' && (tps.status_kapasitas === 'Waspada' || tps.status === 'Kuning')) ||
      (filterStatus === 'Kritis' && (tps.status_kapasitas === 'Kritis' || tps.status === 'Merah'));

    return matchesSearch && matchesStatus;
  });

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportLoading(true);
    setReportError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/laporan/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tps_id: reportingTps.id,
          nama_pelapor: formData.nama_pelapor,
          no_hp_pelapor: formData.no_hp_pelapor,
          jenis_laporan: formData.jenis_laporan,
          deskripsi: formData.deskripsi,
        }),
      });

      if (!response.ok) {
        throw new Error('Gagal mengirim laporan');
      }

      setReportSuccess(true);
      setFormData({ nama_pelapor: '', no_hp_pelapor: '', jenis_laporan: 'Penuh', deskripsi: '' });
    } catch (err) {
      console.error('Report submission error:', err);
      setReportError('Maaf, gagal mengirim laporan. Silakan coba lagi.');
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px' }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Direktori Web-GIS TPS Surabaya</h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Monitoring Titik Penampungan Sementara &bull; Data Terupdate dari Database
            </span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Tutup">
            &times;
          </button>
        </div>

        <div className="modal-body">
          {/* If citizen is filling a report form for a TPS */}
          {reportingTps ? (
            <div style={{ animation: 'fadeIn 0.2s ease' }}>
              <button 
                type="button" 
                onClick={() => setReportingTps(null)} 
                style={{ color: '#059669', fontSize: '0.88rem', fontWeight: 600, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                &larr; Kembali ke daftar TPS
              </button>

              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                Lapor Kondisi TPS: {reportingTps.nama}
              </h4>
              <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '18px' }}>
                Laporan warga akan langsung diteruskan ke Pengawas Lapangan DLH &amp; Driver Truk Surabaya (tanpa perlu login).
              </p>

              {reportSuccess ? (
                <div style={{ padding: '20px', background: '#dcfce7', borderRadius: '12px', border: '1px solid #86efac', textAlign: 'center', color: '#14532d' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>
                    Laporan Berhasil Terkirim!
                  </div>
                  <div style={{ fontSize: '0.88rem', marginBottom: '16px' }}>
                    Terima kasih atas kepedulian Anda. Satgas DLH Surabaya segera menindaklanjuti lokasi ini.
                    Simpan nomor HP Anda untuk memantau status laporan.
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a
                      href="#pantau-laporan"
                      className="btn-pill-green"
                      onClick={onClose}
                      style={{ padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="7" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                      Pantau Status Laporan
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setReportSuccess(false);
                        setReportingTps(null);
                      }}
                      style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #86efac', background: '#ffffff', color: '#166534', fontWeight: 600 }}
                    >
                      Buat Laporan Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit}>
                  {reportError && (
                    <div style={{ color: '#dc2626', fontSize: '0.82rem', marginBottom: '12px', padding: '8px', background: '#fef2f2', borderRadius: '6px', border: '1px solid #fecaca' }}>
                      {reportError}
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        Nama Pelapor:
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.nama_pelapor}
                        onChange={(e) => setFormData({...formData, nama_pelapor: e.target.value})}
                        placeholder="Nama lengkap Anda"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        No. HP Pelapor:
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.no_hp_pelapor}
                        onChange={(e) => setFormData({...formData, no_hp_pelapor: e.target.value})}
                        placeholder="08xxxxxxxxxx"
                        pattern="[0-9+\\-\\s]{8,20}"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Kategori Masalah:
                    </label>
                    <select 
                      required
                      value={formData.jenis_laporan}
                      onChange={(e) => setFormData({...formData, jenis_laporan: e.target.value})}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                    >
                      <option value="Penuh">Sampah Meluap (Overcapacity &ge;80%)</option>
                      <option value="Lainnya">Bau Menyengat Mengganggu Permukiman</option>
                      <option value="Rusak">Kontainer / Fasilitas TPS Rusak</option>
                      <option value="Tidak Terawat">Tumpukan Sampah di Luar Kontainer</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Deskripsi Singkat / Catatan Lokasi:
                    </label>
                    <textarea 
                      required
                      rows="3"
                      value={formData.deskripsi}
                      onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                      placeholder="Contoh: Sampah menumpuk hingga ke bahu jalan, mohon segera diangkut truk DLH."
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', fontFamily: 'inherit' }}
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button 
                      type="button" 
                      onClick={() => setReportingTps(null)}
                      disabled={reportLoading}
                      style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#475569', fontWeight: 600, cursor: reportLoading ? 'not-allowed' : 'pointer' }}
                    >
                      Batal
                    </button>
                    <button 
                      type="submit" 
                      className="btn-pill-green"
                      disabled={reportLoading}
                      style={{ padding: '9px 22px', borderRadius: '8px', opacity: reportLoading ? 0.7 : 1, cursor: reportLoading ? 'not-allowed' : 'pointer' }}
                    >
                      {reportLoading ? 'Mengirim...' : 'Kirim Laporan Sekarang'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <>
              {/* Search & Filter Controls */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Cari nama TPS atau kecamatan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: '240px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.9rem'
                  }}
                />
                
                {/* Status Tabs */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['Semua', 'Aman', 'Waspada', 'Kritis'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFilterStatus(status)}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        background: filterStatus === status ? '#047857' : '#f8fafc',
                        color: filterStatus === status ? '#ffffff' : '#475569'
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* TPS List Table / Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto' }}>
                {isLoading ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                    Memuat data TPS dari database...
                  </div>
                ) : filteredList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                    Tidak ada TPS yang sesuai dengan filter pencarian.
                  </div>
                ) : (
                  filteredList.map((tps) => {
                    const isCritical = tps.status_kapasitas === 'Kritis' || tps.status === 'Merah';
                    const isWarning = tps.status_kapasitas === 'Waspada' || tps.status === 'Kuning';
                    const pct = tps.persentase_kapasitas ?? tps.kapasitasPersen ?? null;
                    const hasCapacityData = pct != null;
                    const badgeClass = !hasCapacityData ? 'gray' : isCritical ? 'red' : isWarning ? 'yellow' : 'green';
                    const pctValue = pct ?? 0;
                    
                    return (
                      <div
                        key={tps.id}
                        style={{
                          padding: '14px 18px',
                          borderRadius: '14px',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '16px',
                          transition: 'border-color 0.2s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{tps.nama}</strong>
                            <span className={`map-tooltip-badge ${badgeClass}`} style={{ margin: 0 }}>
                              {pct != null ? `${pct}% • ` : ''}{tps.status_kapasitas || tps.statusText || (isCritical ? 'Kritis' : isWarning ? 'Waspada' : 'Aman')}
                            </span>
                          </div>

                          <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            Kec. {tps.kecamatan || '—'} &bull; Lokasi: {tps.lokasi || '—'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: '3px' }}>
                            Daya tampung: {tps.daya_tampung_m3 || tps.kapasitasM3 || '—'} m³
                            {tps.volume_aktual_m3 != null ? ` • Terisi: ${tps.volume_aktual_m3} m³` : ''}
                            {' • Operasional: '}{tps.status}
                          </div>
                        </div>

                        {/* Capacity Progress Bar */}
                        <div style={{ width: '130px', textAlign: 'right' }}>
                          <div style={{
                            width: '100%',
                            height: '8px',
                            background: '#e2e8f0',
                            borderRadius: '999px',
                            overflow: 'hidden',
                            marginBottom: '6px'
                          }}>
                            <div style={{
                              width: `${pctValue}%`,
                              height: '100%',
                              background: !hasCapacityData ? '#cbd5e1' : isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981',
                              borderRadius: '999px'
                            }}></div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setReportingTps(tps)}
                            style={{
                              fontSize: '0.76rem',
                              color: '#b91c1c',
                              fontWeight: 600,
                              textDecoration: 'underline',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            Lapor Kendala
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
