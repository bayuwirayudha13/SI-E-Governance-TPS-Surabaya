import React, { useState } from 'react';
import { API_BASE_URL } from '../api/client';

const STATUS_LABELS = {
  'Belum Ditindaklanjuti': 'Menunggu',
  Diproses: 'Diproses',
  Selesai: 'Selesai',
};

const STATUS_CLASS = {
  'Belum Ditindaklanjuti': 'is-pending',
  Diproses: 'is-process',
  Selesai: 'is-done',
};

const CATEGORY_CLASS = {
  Penuh: 'is-penuh',
  Rusak: 'is-rusak',
  'Tidak Terawat': 'is-terawat',
  Lainnya: 'is-lainnya',
};

const STEPS = ['Belum Ditindaklanjuti', 'Diproses', 'Selesai'];

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function stepIndex(status) {
  const idx = STEPS.indexOf(status);
  return idx < 0 ? 0 : idx;
}

export default function LacakLaporanPage() {
  const [noHp, setNoHp] = useState('');
  const [results, setResults] = useState(null);
  const [searchedHp, setSearchedHp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const digits = noHp.replace(/\D/g, '');
    if (digits.length < 8) {
      setError('Masukkan nomor HP yang valid (minimal 8 digit).');
      return;
    }

    setIsLoading(true);
    setResults(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/laporan/track?no_hp=${encodeURIComponent(noHp.trim())}`,
      );
      if (!response.ok) throw new Error('Gagal memeriksa laporan');
      const data = await response.json();
      setResults(Array.isArray(data) ? data : []);
      setSearchedHp(noHp.trim());
    } catch (err) {
      console.error('Track laporan error:', err);
      setError('Gagal memeriksa laporan. Silakan coba beberapa saat lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="track-page">
      {/* HERO BAND */}
      <section className="track-hero">
        <div className="hero-contour-bg" />
        <div className="container track-hero-inner">
          <span className="track-eyebrow">Layanan Publik SI-Petasan</span>
          <h1 className="track-title">
            Pantau Status <span>Laporan Anda</span>
          </h1>
          <p className="track-subtitle">
            Masukkan nomor HP yang Anda gunakan saat melapor ke TPS. Kami akan
            menampilkan seluruh laporan beserta status tindak lanjutnya secara
            real-time.
          </p>
        </div>
      </section>

      {/* BODY */}
      <div className="container track-body">
        <div className="track-card">
          <form className="track-form" onSubmit={handleSubmit}>
            <label htmlFor="track-no-hp" className="track-label">
              Nomor HP Pelapor
            </label>
            <div className="track-input-row">
              <input
                id="track-no-hp"
                type="tel"
                inputMode="tel"
                className="track-input"
                placeholder="Contoh: 081234567890"
                value={noHp}
                onChange={(e) => setNoHp(e.target.value)}
                disabled={isLoading}
              />
              <button type="submit" className="btn-pill-dark track-submit" disabled={isLoading}>
                {isLoading ? 'Memeriksa...' : 'Cek Status'}
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </div>
            <p className="track-hint">
              Gunakan nomor yang sama seperti saat mengirim laporan. Format
              08xx, +62xx, atau 62xx semuanya dikenali.
            </p>
          </form>

          {error && <div className="track-alert is-error">{error}</div>}

          {isLoading && (
            <div className="track-state">
              <div className="track-spinner" />
              <span>Sedang mencari laporan...</span>
            </div>
          )}

          {!isLoading && results !== null && (
            <div className="track-results">
              <div className="track-results-head">
                <h2>
                  Hasil Pencarian{' '}
                  <span className="track-results-phone">{searchedHp}</span>
                </h2>
                <span className="track-results-count">
                  {results.length} laporan ditemukan
                </span>
              </div>

              {results.length === 0 ? (
                <div className="track-state is-empty">
                  <div className="track-empty-icon">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="9" y1="13" x2="15" y2="13" />
                      <line x1="9" y1="17" x2="13" y2="17" />
                    </svg>
                  </div>
                  <strong>Tidak ada laporan ditemukan</strong>
                  <p>
                    Pastikan nomor HP sudah benar dan sesuai dengan nomor yang
                    Anda isi saat melapor. Laporan hanya dapat dipantau dengan
                    nomor yang sama.
                  </p>
                </div>
              ) : (
                <ul className="track-report-list">
                  {results.map((report) => {
                    const statusClass = STATUS_CLASS[report.status_tindak_lanjut] || 'is-pending';
                    const categoryClass = CATEGORY_CLASS[report.jenis_laporan] || 'is-lainnya';
                    const currentStep = stepIndex(report.status_tindak_lanjut);
                    return (
                      <li key={report.id} className="track-report-card">
                        <div className="track-report-top">
                          <div>
                            <span className={`track-badge-cat ${categoryClass}`}>
                              {report.jenis_laporan}
                            </span>
                            <h3 className="track-report-tps">
                              {report.tps_nama || `TPS #${report.tps_id}`}
                            </h3>
                            <span className="track-report-date">
                              Dilaporkan {formatDate(report.tanggal_lapor)}
                            </span>
                          </div>
                          <span className={`track-badge-status ${statusClass}`}>
                            {STATUS_LABELS[report.status_tindak_lanjut] || report.status_tindak_lanjut}
                          </span>
                        </div>

                        {report.deskripsi && (
                          <p className="track-report-desc">{report.deskripsi}</p>
                        )}

                        <div className="track-steps">
                          {STEPS.map((step, idx) => (
                            <div
                              key={step}
                              className={`track-step ${idx <= currentStep ? 'is-active' : ''} ${idx < currentStep ? 'is-done' : ''}`}
                            >
                              <span className="track-step-dot">
                                {idx < currentStep ||
                                (idx === currentStep &&
                                  report.status_tindak_lanjut === 'Selesai')
                                  ? '✓'
                                  : idx + 1}
                              </span>
                              <span className="track-step-label">
                                {idx === 0 ? 'Dilaporkan' : STATUS_LABELS[step]}
                              </span>
                            </div>
                          ))}
                        </div>

                        {report.catatan_admin && (
                          <div className="track-note">
                            <strong>Catatan Petugas:</strong> {report.catatan_admin}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {!isLoading && results === null && !error && (
            <div className="track-tips">
              <div className="track-tip">
                <span className="track-tip-icon">1</span>
                <div>
                  <strong>Laporkan masalah TPS</strong>
                  <p>Pilih TPS pada peta lalu tekan tombol “Lapor Kendala”.</p>
                </div>
              </div>
              <div className="track-tip">
                <span className="track-tip-icon">2</span>
                <div>
                  <strong>Simpan nomor HP</strong>
                  <p>Nomor HP yang Anda isi menjadi kunci untuk memantau laporan.</p>
                </div>
              </div>
              <div className="track-tip">
                <span className="track-tip-icon">3</span>
                <div>
                  <strong>Pantau tindak lanjut</strong>
                  <p>Status akan berubah saat petugas memproses dan menyelesaikan laporan.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
