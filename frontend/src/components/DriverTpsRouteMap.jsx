import React, { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  IconAlert,
  IconClock,
  IconMapPin,
  IconNavigation,
  IconTruck,
} from './common/AppIcons';

const SURABAYA_CENTER = [-7.2575, 112.7521];
const TPA_BENOWO = {
  name: 'TPA Benowo (Waste to Energy)',
  address: 'Jl. Raya Kendung, Benowo, Surabaya',
  lat: -7.2185,
  lng: 112.6042,
};

const URGENCY = {
  Kritis: { color: '#dc2626', bg: '#fee2e2', label: 'Kritis' },
  Waspada: { color: '#d97706', bg: '#fef3c7', label: 'Waspada' },
  Aman: { color: '#16a34a', bg: '#dcfce7', label: 'Aman' },
  BelumAdaData: { color: '#64748b', bg: '#f1f5f9', label: 'Belum Ada Data' },
};

const getUrgencyKey = (tps) => {
  const percentage = Number(tps?.persentase_kapasitas);
  if (!Number.isFinite(percentage)) return 'BelumAdaData';
  if (percentage >= 80) return 'Kritis';
  if (percentage >= 60) return 'Waspada';
  return 'Aman';
};

const getPercentage = (tps) => {
  const percentage = Number(tps?.persentase_kapasitas);
  return Number.isFinite(percentage) ? percentage : null;
};

const hitungJarakKm = (a, b) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export default function DriverTpsRouteMap({
  tpsList = [],
  officerName = 'Driver Pengangkut',
  wilayahKecamatan = '',
  height = '460px',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  const orderedTps = useMemo(() => {
    return [...tpsList].sort((a, b) => {
      const pa = getPercentage(a);
      const pb = getPercentage(b);
      if (pa === null && pb === null) return (a.nama || '').localeCompare(b.nama || '');
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pb - pa;
    });
  }, [tpsList]);

  const tpsWithCoords = useMemo(
    () =>
      orderedTps
        .map((tps) => ({
          ...tps,
          lat: parseFloat(tps.latitude),
          lng: parseFloat(tps.longitude),
        }))
        .filter((tps) => Number.isFinite(tps.lat) && Number.isFinite(tps.lng)),
    [orderedTps],
  );

  const stats = useMemo(() => {
    const kritis = orderedTps.filter((tps) => getUrgencyKey(tps) === 'Kritis').length;
    const waspada = orderedTps.filter((tps) => getUrgencyKey(tps) === 'Waspada').length;
    const aman = orderedTps.filter((tps) => getUrgencyKey(tps) === 'Aman').length;
    let totalDistanceKm = 0;
    for (let i = 1; i < tpsWithCoords.length; i += 1) {
      totalDistanceKm += hitungJarakKm(tpsWithCoords[i - 1], tpsWithCoords[i]);
    }
    const tpaDistanceKm = tpsWithCoords.length
      ? hitungJarakKm(tpsWithCoords[tpsWithCoords.length - 1], TPA_BENOWO)
      : 0;
    return {
      kritis,
      waspada,
      aman,
      totalDistanceKm: totalDistanceKm.toFixed(1),
      tpaDistanceKm: tpaDistanceKm.toFixed(1),
    };
  }, [orderedTps, tpsWithCoords]);

  // Inisialisasi peta sekali.
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: SURABAYA_CENTER,
      zoom: 12,
      zoomControl: true,
      attributionControl: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const timer = setTimeout(() => map.invalidateSize(), 200);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Gambar ulang rute saat daftar TPS berubah.
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (tpsWithCoords.length === 0) {
      map.setView(SURABAYA_CENTER, 12);
      return;
    }

    const latLngs = tpsWithCoords.map((tps) => [tps.lat, tps.lng]);

    L.polyline(latLngs, {
      color: '#15803d',
      weight: 8,
      opacity: 0.18,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layerGroup);

    L.polyline(latLngs, {
      color: '#16a34a',
      weight: 4,
      opacity: 0.95,
      dashArray: '8, 8',
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layerGroup);

    tpsWithCoords.forEach((tps, index) => {
      const urgencyKey = getUrgencyKey(tps);
      const urgency = URGENCY[urgencyKey];
      const percentage = getPercentage(tps);

      const icon = L.divIcon({
        html: `
          <div style="
            width: 36px; height: 36px; border-radius: 50%;
            background: ${urgency.color}; color: #ffffff;
            display: flex; align-items: center; justify-content: center;
            font-weight: 800; font-size: 10px;
            border: 2.5px solid #ffffff;
            box-shadow: 0 4px 10px rgba(0,0,0,0.28);
          ">${index + 1}</div>
        `,
        className: 'driver-tps-route-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -20],
      });

      const marker = L.marker([tps.lat, tps.lng], { icon }).addTo(layerGroup);
      const popup = document.createElement('div');
      popup.style.minWidth = '220px';

      const title = document.createElement('strong');
      title.textContent = `#${index + 1} ${tps.nama || `TPS ${tps.id}`}`;
      title.style.display = 'block';
      title.style.color = '#0f172a';
      title.style.marginBottom = '4px';

      const location = document.createElement('div');
      location.textContent = `${tps.lokasi || '-'} · ${tps.kecamatan || '-'}`;
      location.style.fontSize = '0.78rem';
      location.style.color = '#475569';
      location.style.marginBottom = '6px';

      const capacity = document.createElement('div');
      capacity.textContent = percentage === null
        ? 'Belum ada laporan keterisian terverifikasi'
        : `Keterisian terverifikasi: ${percentage.toFixed(2)}% (${urgency.label})`;
      capacity.style.fontWeight = '700';
      capacity.style.fontSize = '0.78rem';
      capacity.style.color = urgency.color;

      const navigation = document.createElement('a');
      navigation.href = `https://www.google.com/maps/dir/?api=1&destination=${tps.lat},${tps.lng}`;
      navigation.target = '_blank';
      navigation.rel = 'noreferrer';
      navigation.textContent = 'Navigasi GPS →';
      navigation.style.display = 'inline-block';
      navigation.style.marginTop = '8px';
      navigation.style.background = '#0284c7';
      navigation.style.color = '#ffffff';
      navigation.style.padding = '6px 10px';
      navigation.style.borderRadius = '6px';
      navigation.style.fontSize = '0.76rem';
      navigation.style.fontWeight = '700';
      navigation.style.textDecoration = 'none';

      popup.append(title, location, capacity, navigation);
      marker.bindPopup(popup);
    });

    // Titik akhir rute: TPA Benowo.
    const lastTps = tpsWithCoords[tpsWithCoords.length - 1];
    L.polyline(
      [
        [lastTps.lat, lastTps.lng],
        [TPA_BENOWO.lat, TPA_BENOWO.lng],
      ],
      {
        color: '#0369a1',
        weight: 5,
        opacity: 0.92,
        dashArray: '4, 10',
        lineCap: 'round',
      },
    ).addTo(layerGroup);

    const tpaIcon = L.divIcon({
      html: `
        <div style="
          width: 42px; height: 42px; border-radius: 50%;
          background: #0369a1; color: #ffffff;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 11px;
          border: 3px solid #ffffff;
          box-shadow: 0 4px 12px rgba(3,105,161,0.4);
        ">TPA</div>
      `,
      className: 'driver-tpa-marker',
      iconSize: [42, 42],
      iconAnchor: [21, 21],
      popupAnchor: [0, -22],
    });
    const tpaMarker = L.marker([TPA_BENOWO.lat, TPA_BENOWO.lng], {
      icon: tpaIcon,
    }).addTo(layerGroup);
    const tpaPopup = document.createElement('div');
    tpaPopup.style.minWidth = '220px';

    const tpaTitle = document.createElement('strong');
    tpaTitle.textContent = TPA_BENOWO.name;
    tpaTitle.style.display = 'block';
    tpaTitle.style.color = '#0f172a';
    tpaTitle.style.marginBottom = '4px';

    const tpaAddress = document.createElement('div');
    tpaAddress.textContent = TPA_BENOWO.address;
    tpaAddress.style.fontSize = '0.78rem';
    tpaAddress.style.color = '#475569';
    tpaAddress.style.marginBottom = '6px';

    const tpaDistance = document.createElement('div');
    tpaDistance.textContent = `Estimasi dari TPS terakhir: ${stats.tpaDistanceKm} km`;
    tpaDistance.style.fontWeight = '700';
    tpaDistance.style.fontSize = '0.78rem';
    tpaDistance.style.color = '#0369a1';

    const tpaNavigation = document.createElement('a');
    tpaNavigation.href = `https://www.google.com/maps/dir/?api=1&destination=${TPA_BENOWO.lat},${TPA_BENOWO.lng}`;
    tpaNavigation.target = '_blank';
    tpaNavigation.rel = 'noreferrer';
    tpaNavigation.textContent = 'Navigasi ke TPA →';
    tpaNavigation.style.display = 'inline-block';
    tpaNavigation.style.marginTop = '8px';
    tpaNavigation.style.background = '#0369a1';
    tpaNavigation.style.color = '#ffffff';
    tpaNavigation.style.padding = '6px 10px';
    tpaNavigation.style.borderRadius = '6px';
    tpaNavigation.style.fontSize = '0.76rem';
    tpaNavigation.style.fontWeight = '700';
    tpaNavigation.style.textDecoration = 'none';

    tpaPopup.append(tpaTitle, tpaAddress, tpaDistance, tpaNavigation);
    tpaMarker.bindPopup(tpaPopup);

    map.fitBounds(
      L.latLngBounds([
        ...latLngs,
        [TPA_BENOWO.lat, TPA_BENOWO.lng],
      ]),
      { padding: [36, 36], maxZoom: 15 },
    );
  }, [tpsWithCoords, stats.tpaDistanceKm]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="tps-card">
        <div className="tps-card-header">
          <div>
            <h3 className="tps-card-title">Rute Pengangkutan TPS Prioritas</h3>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.82rem' }}>
              Driver: <strong>{officerName}</strong>
              {wilayahKecamatan ? ` · Kec. ${wilayahKecamatan}` : ''}
              {' '}· Urutan berdasarkan keterisian terverifikasi tertinggi.
            </p>
          </div>
          <span className="tps-card-subtitle">{tpsWithCoords.length} titik</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 10,
            padding: '0 20px 16px',
          }}
        >
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.72rem', color: '#991b1b', fontWeight: 700 }}>TPS KRITIS</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#dc2626' }}>{stats.kritis}</div>
          </div>
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.72rem', color: '#92400e', fontWeight: 700 }}>TPS WASPADA</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#d97706' }}>{stats.waspada}</div>
          </div>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.72rem', color: '#166534', fontWeight: 700 }}>TPS AMAN</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#16a34a' }}>{stats.aman}</div>
          </div>
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.72rem', color: '#1e40af', fontWeight: 700 }}>ESTIMASI JARAK</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#2563eb' }}>{stats.totalDistanceKm} km</div>
          </div>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.72rem', color: '#075985', fontWeight: 700 }}>JARAK KE TPA</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0369a1' }}>{tpsWithCoords.length ? `${stats.tpaDistanceKm} km` : '—'}</div>
          </div>
        </div>

        <div
          ref={mapContainerRef}
          style={{
            width: '100%',
            height,
            minHeight: 360,
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            marginBottom: 16,
          }}
        />
      </div>

      <div className="tps-card">
        <div className="tps-card-header">
          <h3 className="tps-card-title">Urutan Titik Pengangkutan</h3>
          <span className="tps-card-subtitle">
            {orderedTps.length === 0 ? 'Belum ada TPS' : `${orderedTps.length} TPS`}
          </span>
        </div>

        <div className="tps-capacity-list" style={{ padding: '0 20px 20px', maxHeight: 420 }}>
          {orderedTps.length === 0 ? (
            <p style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>
              Belum ada TPS yang ditugaskan kepada Anda.
            </p>
          ) : (
            orderedTps.map((tps, index) => {
              const urgencyKey = getUrgencyKey(tps);
              const urgency = URGENCY[urgencyKey];
              const percentage = getPercentage(tps);
              const hasCoord = tpsWithCoords.some((item) => item.id === tps.id);
              return (
                <div key={tps.id} className="tps-capacity-item-card">
                  <div className="tps-capacity-item-top" style={{ gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: urgency.color,
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.82rem',
                          flexShrink: 0,
                        }}
                      >
                        {index + 1}
                      </div>
                      <div>
                        <span className="tps-id-code">ID: {tps.id}</span>
                        <h4 className="tps-item-name">{tps.nama}</h4>
                        <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 0 0' }}>
                          {tps.lokasi || tps.kecamatan || 'Lokasi belum tersedia'}
                        </p>
                      </div>
                    </div>
                    <span
                      className="tps-status-badge"
                      style={{ background: urgency.bg, color: urgency.color, border: `1px solid ${urgency.color}33` }}
                    >
                      {urgency.label}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      fontSize: '0.82rem',
                      color: '#475569',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <IconMapPin size={14} />
                      {percentage === null ? 'Belum ada data keterisian' : `${percentage.toFixed(2)}% terisi`}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <IconAlert size={14} color={urgency.color} />
                      {tps.daya_tampung_m3 != null ? `${tps.daya_tampung_m3} m³` : 'Daya tampung belum tercatat'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <IconClock size={14} />
                      {tps.waktu_monitoring_terakhir
                        ? new Date(tps.waktu_monitoring_terakhir).toLocaleString('id-ID')
                        : 'Belum ada monitoring'}
                    </div>
                    {hasCoord ? (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${tps.latitude},${tps.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          background: '#0284c7',
                          color: '#ffffff',
                          padding: '6px 12px',
                          borderRadius: 6,
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <IconNavigation size={13} /> Navigasi
                      </a>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '0.76rem' }}>Koordinat belum tersedia</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {orderedTps.length > 0 && (
        <div className="tps-card">
          <div className="tps-card-header">
            <div>
              <h3 className="tps-card-title">Titik Akhir: TPA Benowo</h3>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.82rem' }}>
                Setelah TPS terakhir, armada menuju TPA Benowo (Waste to Energy).
              </p>
            </div>
            <span className="tps-card-subtitle">TPA</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              padding: '0 20px 20px',
              fontSize: '0.84rem',
              color: '#475569',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <IconTruck size={18} color="#0369a1" />
              <div>
                <strong style={{ color: '#0f172a' }}>{TPA_BENOWO.name}</strong>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{TPA_BENOWO.address}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span>Estimasi dari TPS terakhir: <strong>{tpsWithCoords.length ? `${stats.tpaDistanceKm} km` : '—'}</strong></span>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${TPA_BENOWO.lat},${TPA_BENOWO.lng}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: '#0369a1',
                  color: '#ffffff',
                  padding: '6px 12px',
                  borderRadius: 6,
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <IconNavigation size={13} /> Navigasi TPA
              </a>
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 14px',
          borderRadius: 10,
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          color: '#475569',
          fontSize: '0.8rem',
        }}
      >
        <IconTruck size={16} color="#16a34a" />
        Rute ini hanya rekomendasi urutan. Tetap patuhi kondisi lalu lintas dan arahan koordinator armada.
      </div>
    </div>
  );
}
