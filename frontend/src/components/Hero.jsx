import React from 'react';
import HeroMap from './HeroMap';

export default function Hero({ onOpenTpsModal, onOpenTpsDetail, onOpenReport }) {
  return (
    <section id="beranda" className="hero-section">
      <div className="hero-contour-bg"></div>
      <div className="container">
        <div className="hero-grid">
          {/* Left Column: Headlines & Call to Action */}
          <div className="hero-content">
            <h1 className="hero-title">
              <span>Kelola sampah</span>
              <span>selamatkan bumi!</span>
            </h1>
            <p className="hero-description">
              Sistem Informasi Pemetaan Kapasitas TPS Kota Surabaya berbasis OpenStreetMap (OSM). Pantau ketersediaan daya tampung sampah secara real-time, pilah sampah dari rumah tangga, dan dapatkan reward untuk Surabaya yang lebih bersih dan hijau.
            </p>
            <div className="hero-cta">
              <button 
                type="button" 
                className="btn-pill-dark"
                onClick={onOpenTpsModal}
                id="hero-cta-btn"
              >
                <span>Mulai Sekarang</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>

              <a href="#pantau-laporan" className="btn-hero-login" id="hero-track-btn">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <span>Pantau Laporan</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive OpenStreetMap (OSM) */}
          <HeroMap
            onOpenTpsModal={onOpenTpsModal}
            onOpenDetail={onOpenTpsDetail}
            onOpenReport={onOpenReport}
          />
        </div>
      </div>
    </section>
  );
}
