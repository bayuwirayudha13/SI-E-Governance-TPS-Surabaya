import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../api/client";
import AdminChat from "./AdminChat";
import TpsMapSuperadmin from "./TpsMapSuperadmin";
import TpsDetailModal from "./TpsDetailModal";
import MonitoringVerificationPanel from "./MonitoringVerificationPanel";
import { petugasTpsApi } from "../api/petugasTps";
import logoSipetasanImg from "../assets/images/logo_sipetasan.png";
import { 
  IconTruck, 
  IconTrendingUp, 
  IconAlert, 
  IconMegaphone, 
  IconBuilding, 
  IconGraduationCap, 
  IconAnchor, 
  IconTree, 
  IconMap, 
  IconUsers, 
  IconCalendar,
  IconCheck
} from "./common/AppIcons";

const API_BASE = API_BASE_URL;

export default function AdminPanel({ onLogout, currentUser: userFromProp }) {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [currentUser, setCurrentUser] = useState(userFromProp);
  const [wargas, setWargas] = useState([]);
  const [jadwals, setJadwals] = useState([]);
  const [laporanList, setLaporanList] = useState([]);
  const [dispatchedTpsList, setDispatchedTpsList] = useState([]);
  const [showAddJadwalModal, setShowAddJadwalModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTps, setActiveTps] = useState([]);
  const [tpsList, setTpsList] = useState([]);
  const [approvedMonitoringReports, setApprovedMonitoringReports] = useState([]);
  const [tpsStats, setTpsStats] = useState({});
  const [dashboardStats, setDashboardStats] = useState({
    total_tps: 0,
    tps_by_status: [],
    regions: [],
    avg_capacity_all: 0,
    total_reports: 0,
    pending_reports: 0,
  });

  const [selectedTpsDetail, setSelectedTpsDetail] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return localStorage.getItem("sipetasan_sidebar_collapsed") === "true";
  });

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sipetasan_sidebar_collapsed", String(next));
      return next;
    });
  };

  const [newJadwal, setNewJadwal] = useState({
    hari: "",
    waktu_mulai: "",
    waktu_selesai: "",
    area: "",
    petugas: "",
    tipe: "Rutin",
    kecamatan: "",
    kelurahan: "",
  });

  const [jadwalFilterKec, setJadwalFilterKec] = useState("");
  const [jadwalFilterKel, setJadwalFilterKel] = useState("");
  const [jadwalViewKec, setJadwalViewKec] = useState("");
  const [jadwalViewKel, setJadwalViewKel] = useState("");
  const [jadwalViewKelOptions, setJadwalViewKelOptions] = useState([]);
  const [jadwalSearch, setJadwalSearch] = useState("");
  const [kecamatanOptions, setKecamatanOptions] = useState([]);
  const [modalKelOptions, setModalKelOptions] = useState([]);

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");
    const userData = sessionStorage.getItem("user_role");
    const authUser = sessionStorage.getItem("auth_user");

    if (token) {
      if (authUser) {
        setCurrentUser(JSON.parse(authUser));
      } else {
        setCurrentUser({
          role: userData,
          email: sessionStorage.getItem("user_email") || "admin@sipetasan.com",
          nama_lengkap: "Admin",
        });
      }
    }
  }, []);

  // Fetch dashboard stats from API
  useEffect(() => {
    const loadDashboardStats = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/dashboard/stats/public`);
        if (response.ok) {
          const data = await response.json();
          setDashboardStats(data);
        }
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      }
    };

    const loadTpsData = async () => {
      try {
        // Data publik untuk dashboard/radar
        const publicResponse = await fetch(`${API_BASE}/api/tps/public`);
        if (publicResponse.ok) {
          const tpsData = await publicResponse.json();
          setActiveTps(tpsData);

          // Calculate stats for backward compatibility in some components if needed
          const totalCapacity = tpsData.reduce(
            (acc, tps) => acc + (parseFloat(tps.daya_tampung_m3) || 0),
            0,
          );
          const avgCap =
            tpsData.length > 0
              ? (totalCapacity / tpsData.length).toFixed(1)
              : 0;

          setTpsStats({
            total: tpsData.length,
            active: tpsData.filter((t) => t.status === "Aktif").length,
            avgCapacity: avgCap,
            criticalCount: tpsData.filter(
              (t) => (parseFloat(t.daya_tampung_m3) || 0) > 40,
            ).length, // Mock threshold
          });
        }

        // Data lengkap langsung dari database (sama seperti Superadmin)
        const token =
          sessionStorage.getItem("access_token") ||
          localStorage.getItem("access_token");
        const fullResponse = await fetch(`${API_BASE}/api/tps/`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (fullResponse.ok) {
          const fullTpsData = await fullResponse.json();
          setTpsList(Array.isArray(fullTpsData) ? fullTpsData : []);
        } else {
          const fallbackResponse = await fetch(`${API_BASE}/api/tps/public`);
          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            setTpsList(Array.isArray(fallbackData) ? fallbackData : []);
          }
        }
      } catch (err) {
        console.error("Failed to load TPS data:", err);
      }
    };

    loadDashboardStats();
    loadTpsData();
  }, []);

  useEffect(() => {
    if (activeMenu === "warga" || activeMenu === "dashboard") {
      loadWargas();
    }
    if (activeMenu === "jadwal" || activeMenu === "dashboard") {
      loadJadwals();
    }
    if (activeMenu === "dashboard" || activeMenu === "laporan") {
      loadLaporan();
    }
    if (activeMenu === "dashboard") {
      loadMonitoringStats();
    }
  }, [activeMenu]);

  // Load kecamatan options for jadwal filter
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/wilayah/kecamatan`);
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d) && d.length) {
            setKecamatanOptions(d.map((x) => ({ id: x.id || x.nama, nama: x.nama || x })));
          }
        }
      } catch {}
    })();
  }, []);

  // Fetch kelurahan for jadwal view filter saat kecamatan berubah
  useEffect(() => {
    if (!jadwalViewKec) {
      setJadwalViewKelOptions([]);
      return;
    }
    let active = true;
    (async () => {
      try {
        const r = await fetch(
          `${API_BASE}/api/wilayah/kelurahan?kecamatan=${encodeURIComponent(jadwalViewKec)}`,
        );
        if (r.ok) {
          const d = await r.json();
          if (active) {
            setJadwalViewKelOptions(
              (d || []).map((x) => ({ id: x.id || x.nama, nama: x.nama || x })),
            );
          }
        } else if (active) {
          setJadwalViewKelOptions([]);
        }
      } catch {
        if (active) setJadwalViewKelOptions([]);
      }
    })();
    return () => {
      active = false;
    };
  }, [jadwalViewKec]);

  // Fetch kelurahan options untuk modal tambah jadwal saat kecamatan berubah
  useEffect(() => {
    const kec = newJadwal.kecamatan;
    if (!kec) {
      setModalKelOptions([]);
      return;
    }
    let active = true;
    (async () => {
      try {
        const r = await fetch(
          `${API_BASE}/api/wilayah/kelurahan?kecamatan=${encodeURIComponent(kec)}`,
        );
        if (r.ok) {
          const d = await r.json();
          if (active) {
            setModalKelOptions(
              (d || []).map((x) => ({ id: x.id || x.nama, nama: x.nama || x })),
            );
          }
        } else if (active) {
          setModalKelOptions([]);
        }
      } catch {
        if (active) setModalKelOptions([]);
      }
    })();
    return () => {
      active = false;
    };
  }, [newJadwal.kecamatan]);

  const loadLaporan = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/laporan/`);
      if (response.ok) {
        const data = await response.json();
        setLaporanList(Array.isArray(data) ? data : []);
        return;
      }
    } catch (err) {
      console.error("Load laporan API error:", err);
      setError("Gagal memuat laporan terbaru dari server.");
      setTimeout(() => setError(""), 4000);
    }
    try {
      const saved = JSON.parse(
        localStorage.getItem("sipetasan_laporan_warga") || "[]",
      );
      if (saved.length > 0) {
        setLaporanList(saved);
        return;
      }
    } catch (err) {
      console.error("Load laporan localStorage error:", err);
    }
    setLaporanList([]);
  };

  const loadMonitoringStats = async () => {
    try {
      const data = await petugasTpsApi.getApprovedReports();
      setApprovedMonitoringReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load monitoring stats error:", err);
      setApprovedMonitoringReports([]);
    }
  };

  const handleDispatchTruck = (tps) => {
    setDispatchedTpsList((prev) => [...prev, tps.id]);
    setSuccess(
      `Instruksi Disposisi Terkirim! Truk Armada DLH SBY-${Math.floor(10 + Math.random() * 89)} segera meluncur ke ${tps.nama} (Kecamatan ${tps.kecamatan}).`,
    );
    setTimeout(() => setSuccess(""), 5000);
  };

  const handleResolveLaporan = (id) => {
    setLaporanList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status_tindak_lanjut: "Selesai" } : item,
      ),
    );
    setSuccess(
      `Laporan aduan #${id} berhasil divalidasi dan ditandai selesai ditangani.`,
    );
    setTimeout(() => setSuccess(""), 4500);
  };

  const handleUpdateLaporanStatus = async (id) => {
    try {
      const token = sessionStorage.getItem("access_token");
      const report = laporanList.find((r) => r.id === id);
      const currentStatus = report?.status_tindak_lanjut || "Belum Ditindaklanjuti";
      const newStatus = currentStatus === "Belum Ditindaklanjuti" ? "Diproses" : "Selesai";

      const response = await fetch(
        `${API_BASE}/api/laporan/${id}/status?admin_id=${currentUser?.id || 1}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            status_tindak_lanjut: newStatus,
          }),
        },
      );

      if (!response.ok) throw new Error("Gagal update status");

      setLaporanList((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status_tindak_lanjut: newStatus } : item,
        ),
      );
      setSuccess(`Laporan #${id} status diubah ke "${newStatus}".`);
      setTimeout(() => setSuccess(""), 4500);
    } catch (err) {
      console.error("Update laporan status error:", err);
      setError("Gagal memperbarui status laporan.");
      setTimeout(() => setError(""), 4000);
    }
  };

  const token = sessionStorage.getItem("access_token");

  const loadWargas = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/admin/warga`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setWargas(data);
      } else {
        setWargas([]);
      }
    } catch (err) {
      console.error("Load wargas error:", err);
      setWargas([]);
      setError("Gagal memuat data warga. Silakan coba lagi.");
      setTimeout(() => setError(""), 4000);
    }
  };

  const loadJadwals = async () => {
    try {
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_BASE}/api/jadwal/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setJadwals(data);
      } else {
        setJadwals([]);
      }
    } catch (err) {
      console.error("Load jadwals error:", err);
      setJadwals([]);
      setError("Gagal memuat jadwal pengambilan. Silakan coba lagi.");
      setTimeout(() => setError(""), 4000);
    }
  };

  // ===== Jadwal Pengambilan dikelompokkan per kecamatan & kelurahan =====
  const JADWAL_DAY_ORDER = [
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
    "Minggu",
  ];
  const todayName = JADWAL_DAY_ORDER[(new Date().getDay() + 6) % 7];

  const jadwalSearchTerm = jadwalSearch.trim().toLowerCase();
  const filteredJadwals = jadwals.filter((j) => {
    const kec = (j.kecamatan || "").trim();
    const kel = (j.kelurahan || "").trim();
    if (jadwalViewKec && kec !== jadwalViewKec) return false;
    if (jadwalViewKel && kel !== jadwalViewKel) return false;
    if (!jadwalSearchTerm) return true;
    return [j.hari, j.area, j.petugas, j.tipe, kec, kel]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(jadwalSearchTerm));
  });

  const jadwalGroupMap = new Map();
  filteredJadwals.forEach((j) => {
    const kecamatan = (j.kecamatan || "").trim() || "Wilayah belum diatur";
    const kelurahan = (j.kelurahan || "").trim() || "Kelurahan belum diatur";

    if (!jadwalGroupMap.has(kecamatan)) {
      jadwalGroupMap.set(kecamatan, {
        kecamatan,
        total: 0,
        kelurahanMap: new Map(),
      });
    }
    const kecGroup = jadwalGroupMap.get(kecamatan);
    kecGroup.total += 1;

    if (!kecGroup.kelurahanMap.has(kelurahan)) {
      kecGroup.kelurahanMap.set(kelurahan, { kelurahan, items: [] });
    }
    kecGroup.kelurahanMap.get(kelurahan).items.push(j);
  });

  const sortJadwalItems = (items) =>
    [...items].sort((a, b) => {
      const dayDiff =
        JADWAL_DAY_ORDER.indexOf(a.hari) - JADWAL_DAY_ORDER.indexOf(b.hari);
      if (dayDiff !== 0) return dayDiff;
      return String(a.waktu_mulai || "").localeCompare(
        String(b.waktu_mulai || ""),
      );
    });

  const jadwalGroups = Array.from(jadwalGroupMap.values())
    .map((group) => {
      const kelurahanList = Array.from(group.kelurahanMap.values())
        .map((sub) => ({ ...sub, items: sortJadwalItems(sub.items) }))
        .sort((a, b) => a.kelurahan.localeCompare(b.kelurahan));
      return { ...group, kelurahanList };
    })
    .sort((a, b) => {
      if (a.kecamatan === "Wilayah belum diatur") return 1;
      if (b.kecamatan === "Wilayah belum diatur") return -1;
      return a.kecamatan.localeCompare(b.kecamatan);
    });

  const jadwalKelurahanCount = jadwalGroups.reduce(
    (total, group) => total + group.kelurahanList.length,
    0,
  );
  const isJadwalFilterActive = Boolean(
    jadwalSearchTerm || jadwalViewKec || jadwalViewKel,
  );
  const jadwalKecamatanNames = kecamatanOptions.length
    ? kecamatanOptions.map((k) => k.nama)
    : [
        "Asemrowo",
        "Benowo",
        "Bubutan",
        "Bulak",
        "Dukuh Pakis",
        "Gayungan",
        "Genteng",
        "Gubeng",
        "Gunung Anyar",
        "Jambangan",
        "Karang Pilang",
        "Kenjeran",
        "Krembangan",
        "Lakarsantri",
        "Mulyorejo",
        "Pabean Cantian",
        "Pakal",
        "Rungkut",
        "Sambikerep",
        "Sawahan",
        "Semampir",
        "Simokerto",
        "Sukolilo",
        "Sukomanunggal",
        "Tambaksari",
        "Tandes",
        "Tegalsari",
        "Tenggilis Mejoyo",
        "Wiyung",
        "Wonocolo",
        "Wonokromo",
      ];

  const handleAddJadwal = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/jadwal/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJadwal),
      });
      if (!response.ok) throw new Error("Gagal menambah jadwal");
      setSuccess("Jadwal berhasil ditambahkan");
      setNewJadwal({
        hari: "",
        waktu_mulai: "",
        waktu_selesai: "",
        area: "",
        petugas: "",
        tipe: "Rutin",
        kecamatan: "",
        kelurahan: "",
      });
      setShowAddJadwalModal(false);
      loadJadwals();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJadwal = async (jadwalId) => {
    if (!window.confirm("Yakin ingin menghapus jadwal ini?")) return;
    try {
      const response = await fetch(`${API_BASE}/api/jadwal/${jadwalId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Gagal menghapus jadwal");
      setSuccess("Jadwal berhasil dihapus");
      loadJadwals();
    } catch (err) {
      setError(err.message);
    }
  };

  // Get current date
  const getCurrentDate = () => {
    const days = [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
    ];
    const date = new Date();
    const dayName = days[date.getDay()];
    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleString("id-ID", { month: "long" });
    const year = date.getFullYear();
    return `${dayName}, ${day} ${month} ${year}`;
  };

  // Check if day is passed
  const isDayPassed = (day) => {
    const days = [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
    ];
    const todayIndex = new Date().getDay();
    const targetIndex = days.indexOf(day);
    if (targetIndex === -1) return false;
    return targetIndex < todayIndex;
  };

  return (
    <div className="admin-container">
      {/* Mobile Sticky Top Header Bar with Hamburger Button */}
      <header className="admin-mobile-top-bar">
        <div className="admin-mobile-left">
          <button
            type="button"
            className="admin-mobile-hamburger-btn"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Buka navigasi menu admin"
            title="Menu Navigasi Admin"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div
            className="admin-mobile-brand"
            onClick={() => {
              setActiveMenu("dashboard");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <div className="admin-mobile-logo-icon sipetasan-logo-box">
              <img src={logoSipetasanImg} alt="Logo SI-Petasan" />
            </div>
            <div className="admin-mobile-brand-title">
              <span>SI-Petasan</span>
              <span className="brand-badge-country">ADMIN</span>
            </div>
          </div>
        </div>

        <div className="admin-mobile-right">
          <div className="admin-mobile-status-badge">
            <span
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                background: "#16a34a",
                display: "inline-block",
              }}
            />
            <span>Command Center</span>
          </div>
          <div
            className="admin-mobile-avatar"
            title={currentUser?.nama_lengkap || currentUser?.nama || "Admin"}
          >
            {(currentUser?.nama_lengkap || currentUser?.nama || "A")
              .charAt(0)
              .toUpperCase()}
          </div>
        </div>
      </header>

      {/* Backdrop for Left Slide-over Drawer */}
      <div
        className={`admin-drawer-backdrop ${mobileDrawerOpen ? "open" : ""}`}
        onClick={() => setMobileDrawerOpen(false)}
        aria-hidden={!mobileDrawerOpen}
      />

      {/* Slide-over Left Drawer Menu for Admin */}
      <aside
        className={`admin-mobile-drawer ${mobileDrawerOpen ? "open" : ""}`}
        aria-label="Sidebar Menu Mobile Admin"
      >
        {/* Drawer Top Header: Close button & Logo */}
        <div className="drawer-header">
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Tutup menu"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <div
            className="drawer-brand-logo"
            onClick={() => {
              setActiveMenu("dashboard");
              setMobileDrawerOpen(false);
            }}
            style={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <div
              className="sipetasan-logo-box"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
              }}
            >
              <img src={logoSipetasanImg} alt="Logo SI-Petasan" />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  color: "#0f172a",
                  lineHeight: 1.2,
                }}
              >
                SI-PETASAN
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  color: "#64748b",
                  fontWeight: 600,
                }}
              >
                Admin Panel
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Drawer Content */}
        <div className="drawer-content-scroll">
          <div className="drawer-section-header">Menu Admin</div>
          <nav className="drawer-section">
            <button
              type="button"
              className={`drawer-item ${activeMenu === "dashboard" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("dashboard");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
              </span>
              <span className="drawer-label">Dashboard</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "peta-tps" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("peta-tps");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
                  <line x1="8" y1="2" x2="8" y2="18"></line>
                  <line x1="16" y1="6" x2="16" y2="22"></line>
                </svg>
              </span>
              <span className="drawer-label">Peta TPS</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "warga" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("warga");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                </svg>
              </span>
              <span className="drawer-label">Kelola Warga</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "jadwal" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("jadwal");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="18"
                    rx="2"
                    ry="2"
                  ></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
              </span>
              <span className="drawer-label">Jadwal Pengambilan</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "chat" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("chat");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </span>
              <span className="drawer-label">Chat ke Warga</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "laporan" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("laporan");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </span>
              <span className="drawer-label">Laporan Warga</span>
            </button>
          </nav>
        </div>

        {/* Drawer Footer with Profile & Logout */}
        <div className="admin-drawer-footer">
          <div className="admin-drawer-user-card">
            <div className="admin-profile-avatar">
              {(currentUser?.nama_lengkap || currentUser?.nama || "A")
                .charAt(0)
                .toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "0.88rem",
                  color: "#0f172a",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentUser?.nama_lengkap || currentUser?.nama || "Admin"}
              </div>
              <div
                style={{
                  fontSize: "0.74rem",
                  color: "#64748b",
                  textTransform: "capitalize",
                }}
              >
                {currentUser?.role || "Admin DLH"}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="admin-drawer-logout-btn"
            onClick={onLogout}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Keluar dari Admin</span>
          </button>
        </div>
      </aside>

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}
      >
        <div className="admin-logo-badge">
          <div className="admin-logo-left">
            <div className="admin-logo-icon sipetasan-logo-box" title="SI-PETASAN">
              <img src={logoSipetasanImg} alt="Logo SI-Petasan" />
            </div>
            {!isSidebarCollapsed && (
              <div className="admin-brand-info">
                <div className="admin-brand-name">SI-PETASAN</div>
                <div className="admin-brand-tag">Admin Panel</div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="admin-sidebar-toggle"
            onClick={toggleSidebar}
            title={isSidebarCollapsed ? "Buka Sidebar" : "Sembunyikan Sidebar"}
            aria-label="Toggle Sidebar"
          >
            {isSidebarCollapsed ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            )}
          </button>
        </div>

        <div className="admin-nav-section">
          {!isSidebarCollapsed && (
            <div className="admin-nav-label">MENU ADMIN</div>
          )}
          <nav className="admin-nav-menu">
            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "dashboard" ? "active" : ""}`}
              onClick={() => setActiveMenu("dashboard")}
              title="Dashboard"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              {!isSidebarCollapsed && <span>Dashboard</span>}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "peta-tps" ? "active" : ""}`}
              onClick={() => setActiveMenu("peta-tps")}
              title="Peta TPS"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
                <line x1="8" y1="2" x2="8" y2="18"></line>
                <line x1="16" y1="6" x2="16" y2="22"></line>
              </svg>
              {!isSidebarCollapsed && <span>Peta TPS</span>}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "monitoring-tps" ? "active" : ""}`}
              onClick={() => setActiveMenu("monitoring-tps")}
              title="Verifikasi Monitoring TPS"
            >
              <IconCheck size={18} />
              {!isSidebarCollapsed && <span>Verifikasi Monitoring TPS</span>}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "warga" ? "active" : ""}`}
              onClick={() => setActiveMenu("warga")}
              title="Kelola Warga"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
              </svg>
              {!isSidebarCollapsed && <span>Kelola Warga</span>}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "jadwal" ? "active" : ""}`}
              onClick={() => setActiveMenu("jadwal")}
              title="Jadwal Pengambilan"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              {!isSidebarCollapsed && <span>Jadwal Pengambilan</span>}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "chat" ? "active" : ""}`}
              onClick={() => setActiveMenu("chat")}
              title="Chat ke Warga"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              {!isSidebarCollapsed && <span>Chat ke Warga</span>}
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeMenu === "laporan" ? "active" : ""}`}
              onClick={() => setActiveMenu("laporan")}
              title="Laporan Warga"
            >
              <IconMegaphone size={18} />
              {!isSidebarCollapsed && <span>Laporan Warga</span>}
            </button>
          </nav>
        </div>

        {/* Bottom profile */}
        <div className="admin-bottom-profile">
          <div
            className="admin-profile-card"
            title={`${currentUser?.nama_lengkap || currentUser?.nama || "Admin"} (${currentUser?.role || "Admin"})`}
          >
            <div className="admin-profile-avatar">
              {(currentUser?.nama_lengkap || currentUser?.nama || "A")
                .charAt(0)
                .toUpperCase()}
            </div>
            {!isSidebarCollapsed && (
              <div className="admin-profile-info">
                <div className="admin-profile-name">
                  {currentUser?.nama_lengkap || currentUser?.nama || "Admin"}
                </div>
                <div
                  className="admin-profile-role"
                  style={{
                    fontSize: "0.75rem",
                    color: "#64748b",
                    textTransform: "capitalize",
                  }}
                >
                  {currentUser?.role || "Admin"}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="admin-logout-btn"
            onClick={onLogout}
            title="Keluar"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ flexShrink: 0 }}
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {!isSidebarCollapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-top-header">
          <div>
            <h1 className="admin-page-title">
              {activeMenu === "dashboard" && "Dashboard Admin"}
              {activeMenu === "peta-tps" && "Peta Lokasi TPS"}
              {activeMenu === "monitoring-tps" && "Verifikasi Monitoring TPS"}
              {activeMenu === "warga" && "Kelola Data Warga"}
              {activeMenu === "jadwal" && "Jadwal Pengambilan"}
              {activeMenu === "chat" && "Chat ke Warga"}
              {activeMenu === "laporan" && "Laporan Warga"}
            </h1>
            <div className="admin-page-date">{getCurrentDate()}</div>
          </div>
        </header>

        {success && (
          <div
            style={{
              padding: "12px 16px",
              background: "#dcfce7",
              color: "#166534",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            ✓ {success}
          </div>
        )}
        {error && (
          <div
            style={{
              padding: "12px 16px",
              background: "#fee2e2",
              color: "#b91c1c",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            ✕ {error}
          </div>
        )}

        {activeMenu === "monitoring-tps" && <MonitoringVerificationPanel />}

        {/* DASHBOARD EKSEKUTIF ADMIN */}
        {activeMenu === "dashboard" &&
          (() => {
            const totalTpsCount =
              dashboardStats?.total_tps ||
              tpsList.length ||
              activeTps.length ||
              tpsStats.totalCount ||
              0;
            // Ambil laporan monitoring terbaru per TPS dari backend
            const latestMonitoringByTps = new Map();
            approvedMonitoringReports.forEach((report) => {
              const key = String(report.tps_id);
              const previous = latestMonitoringByTps.get(key);
              const currentTime = new Date(
                report.waktu_monitoring || report.waktu_verifikasi || 0,
              ).getTime();
              const previousTime = previous
                ? new Date(
                    previous.waktu_monitoring ||
                      previous.waktu_verifikasi ||
                      0,
                  ).getTime()
                : -1;
              if (!previous || currentTime >= previousTime) {
                latestMonitoringByTps.set(key, report);
              }
            });
            const latestMonitoringReports = Array.from(
              latestMonitoringByTps.values(),
            );
            const monitoredTpsCount = latestMonitoringReports.length;
            const monitoredVolume = latestMonitoringReports.reduce(
              (sum, report) =>
                sum + (parseFloat(report.volume_aktual_m3) || 0),
              0,
            );
            const avgCapacityPercent =
              monitoredTpsCount > 0
                ? Math.round(
                    latestMonitoringReports.reduce(
                      (sum, report) =>
                        sum + (parseFloat(report.persentase_kapasitas) || 0),
                      0,
                    ) / monitoredTpsCount,
                  )
                : 0;
            const tpsById = new Map(
              tpsList.map((tps) => [String(tps.id), tps]),
            );
            const criticalTpsList = latestMonitoringReports
              .filter(
                (report) =>
                  (parseFloat(report.persentase_kapasitas) || 0) >= 80,
              )
              .map((report) => {
                const tps = tpsById.get(String(report.tps_id)) || {};
                return {
                  ...tps,
                  id: report.tps_id,
                  nama:
                    report.tps_nama ||
                    tps.nama ||
                    `TPS ${report.tps_id}`,
                  kecamatan: tps.kecamatan || "—",
                  wilayahKota: tps.wilayah_kota || "—",
                  dayaTampungM3: tps.daya_tampung_m3,
                  kapasitasPersen:
                    parseFloat(report.persentase_kapasitas) || 0,
                  volumeAktualM3:
                    parseFloat(report.volume_aktual_m3) || 0,
                };
              })
              .sort((a, b) => b.kapasitasPersen - a.kapasitasPersen);
            const pendingReports = laporanList.filter(
              (l) => l.status_tindak_lanjut !== "Selesai",
            );

            const REGIONS = [
              {
                name: "Surabaya Pusat",
                icon: IconBuilding,
                desc: "Tegalsari, Genteng, Bubutan, Simokerto",
              },
              {
                name: "Surabaya Timur",
                icon: IconGraduationCap,
                desc: "Gubeng, Sukolilo, Rungkut, Mulyorejo",
              },
              {
                name: "Surabaya Barat",
                icon: IconBuilding,
                desc: "Tandes, Sambikerep, Benowo, Sukomanunggal",
              },
              {
                name: "Surabaya Utara",
                icon: IconAnchor,
                desc: "Krembangan, Semampir, Pabean Cantian, Kenjeran",
              },
              {
                name: "Surabaya Selatan",
                icon: IconTree,
                desc: "Wonokromo, Wonocolo, Sawahan, Gayungan",
              },
            ];

            // Build region stats from API data (sama seperti Superadmin)
            const regionStats = REGIONS.map((reg) => {
              let regData = dashboardStats?.regions?.find(
                (r) => r.wilayah_kota === reg.name,
              );

              if (!regData) {
                // Fallback: gunakan data TPS dari database
                const list = tpsList.filter(
                  (t) => t.wilayah_kota === reg.name,
                );
                regData = {
                  wilayah_kota: reg.name,
                  total_tps: list.length,
                  avg_capacity:
                    list.length > 0
                      ? Math.round(
                          list.reduce(
                            (acc, t) =>
                              acc + (parseFloat(t.daya_tampung_m3) || 0),
                            0,
                          ) / list.length,
                        )
                      : 0,
                  has_capacity_data: list.some((t) => t.daya_tampung_m3),
                };
              }

              const avgCapacityValue = regData.avg_capacity || 0;
              const statusText = regData.has_capacity_data
                ? "Data Tersedia"
                : "Data Kapasitas Belum Lengkap";
              const statusColor = regData.has_capacity_data
                ? "#10b981"
                : "#94a3b8";

              return {
                ...reg,
                totalTps: regData.total_tps || 0,
                avgCapacity: Math.round(avgCapacityValue * 10) / 10,
                criticalCount: 0,
                statusText,
                statusColor,
                hasCapacityData: regData.has_capacity_data,
              };
            });

            return (
              <div
                className="admin-content-view"
                style={{ paddingBottom: "40px" }}
              >
                {/* Executive Welcome Hero Banner */}
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #064e3b 0%, #047857 55%, #059669 100%)",
                    color: "#ffffff",
                    borderRadius: "16px",
                    padding: "24px 28px",
                    marginBottom: "24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "16px",
                    boxShadow: "0 8px 24px rgba(4, 120, 87, 0.22)",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          background: "rgba(255,255,255,0.2)",
                          padding: "3px 10px",
                          borderRadius: "999px",
                          fontSize: "0.72rem",
                          fontWeight: 800,
                          letterSpacing: "0.5px",
                          textTransform: "uppercase",
                        }}
                      >
                        COMMAND CENTER DLH KOTA SURABAYA
                      </span>
                      <span
                        style={{
                          background: "#22c55e",
                          color: "#ffffff",
                          padding: "3px 10px",
                          borderRadius: "999px",
                          fontSize: "0.72rem",
                          fontWeight: 800,
                        }}
                      >
                        ● LIVE MONITORING
                      </span>
                    </div>
                    <h2
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: 900,
                        margin: "0 0 6px",
                        color: "#ffffff",
                      }}
                    >
                      Executive Municipal Waste Control Center
                    </h2>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.86rem",
                        opacity: 0.9,
                        maxWidth: "680px",
                      }}
                    >
                      Pemantauan terpusat {totalTpsCount} TPS, neraca volume sampah 5
                      wilayah, radar TPS overload darurat, dan koordinasi respon
                      aduan warga Surabaya.
                    </p>
                  </div>

                  <div
                    style={{
                      background: "rgba(255,255,255,0.12)",
                      border: "1px solid rgba(255,255,255,0.25)",
                      borderRadius: "12px",
                      padding: "12px 20px",
                      textAlign: "center",
                      backdropFilter: "blur(8px)",
                      minWidth: "150px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.72rem",
                        opacity: 0.85,
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Indeks Kebersihan Kota
                    </div>
                    <div
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: 900,
                        color: "#fef08a",
                        marginTop: "2px",
                      }}
                    >
                      94.8%
                    </div>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        color: "#bbf7d0",
                        fontWeight: 700,
                      }}
                    >
                      Grade A &bull; Sangat Baik
                    </span>
                  </div>
                </div>

                {/* 4 Executive KPI Cards */}
                <div className="admin-stats-row">
                  {/* KPI 1 */}
                  <div className="admin-stat-card">
                    <div className="stat-card-header">
                      <div className="stat-icon-wrap icon-blue"><IconTruck size={20} /></div>
                      <span className="stat-badge-live">MONITORING</span>
                    </div>
                    <div className="stat-card-number">
                      {monitoredVolume.toFixed(1)} m³
                    </div>
                    <div className="stat-card-label">
                      Volume Sampah Terpantau
                    </div>
                    <div
                      style={{
                        fontSize: "0.74rem",
                        color: "#059669",
                        fontWeight: 700,
                        marginTop: "6px",
                      }}
                    >
                      {monitoredTpsCount} TPS dimonitor &bull;{" "}
                      {totalTpsCount} TPS terdaftar
                    </div>
                  </div>

                  {/* KPI 2 */}
                  <div className="admin-stat-card">
                    <div className="stat-card-header">
                      <div className="stat-icon-wrap icon-gold"><IconTrendingUp size={20} /></div>
                      <span className="stat-badge-live">KOTA</span>
                    </div>
                    <div className="stat-card-number">
                      {avgCapacityPercent}%
                    </div>
                    <div className="stat-card-label">
                      Rata-rata Beban Kapasitas TPS
                    </div>
                    <div
                      style={{
                        fontSize: "0.74rem",
                        color: "#0284c7",
                        fontWeight: 700,
                        marginTop: "6px",
                      }}
                    >
                      {monitoredTpsCount > 0
                        ? `Dari ${monitoredTpsCount} TPS dimonitor`
                        : "Belum ada monitoring terverifikasi"}
                    </div>
                  </div>

                  {/* KPI 3 */}
                  <div
                    className="admin-stat-card"
                    style={{
                      border:
                        criticalTpsList.length > 0
                          ? "1.5px solid #fecaca"
                          : "1px solid #e2e8f0",
                    }}
                  >
                    <div className="stat-card-header">
                      <div
                        className="stat-icon-wrap icon-orange"
                        style={{ background: "#fee2e2", color: "#dc2626", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        <IconAlert size={20} />
                      </div>
                      <span
                        style={{
                          background: "#ef4444",
                          color: "#ffffff",
                          fontSize: "0.65rem",
                          fontWeight: 800,
                          padding: "2px 7px",
                          borderRadius: "6px",
                        }}
                      >
                        OVERLOAD
                      </span>
                    </div>
                    <div
                      className="stat-card-number"
                      style={{ color: "#dc2626" }}
                    >
                      {criticalTpsList.length} TPS
                    </div>
                    <div className="stat-card-label">
                      Kapasitas Kritis (&ge; 80%)
                    </div>
                    <div
                      style={{
                        fontSize: "0.74rem",
                        color:
                          criticalTpsList.length > 0 ? "#dc2626" : "#059669",
                        fontWeight: 700,
                        marginTop: "6px",
                      }}
                    >
                      {criticalTpsList.length > 0
                        ? "Perlu Dispatch Dump Truck"
                        : "Tidak Ada TPS Kritis"}
                    </div>
                  </div>

                  {/* KPI 4 */}
                  <div className="admin-stat-card">
                    <div className="stat-card-header">
                      <div
                        className="stat-icon-wrap icon-sand"
                        style={{ background: "#fdf4ff", color: "#c026d3", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        <IconMegaphone size={20} />
                      </div>
                      <span
                        style={{
                          background: "#8b5cf6",
                          color: "#ffffff",
                          fontSize: "0.65rem",
                          fontWeight: 800,
                          padding: "2px 7px",
                          borderRadius: "6px",
                        }}
                      >
                        ADUAN
                      </span>
                    </div>
                    <div className="stat-card-number">
                      {pendingReports.length} Aduan
                    </div>
                    <div className="stat-card-label">
                      Laporan Warga Menunggu
                    </div>
                    <div
                      style={{
                        fontSize: "0.74rem",
                        color: "#7c3aed",
                        fontWeight: 700,
                        marginTop: "6px",
                      }}
                    >
                      Respon Cepat Tim DLH
                    </div>
                  </div>
                </div>

                {/* SEBARAN BEBAN 5 WILAYAH KOTA SURABAYA */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "16px",
                    padding: "22px 24px",
                    marginBottom: "28px",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "18px",
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          margin: 0,
                          fontSize: "1.1rem",
                          fontWeight: 800,
                          color: "#0f172a",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}><IconMap size={18} /> Sebaran Beban Kapasitas TPS per Wilayah Surabaya</span>
                      </h3>
                      <p
                        style={{
                          margin: "4px 0 0",
                          fontSize: "0.8rem",
                          color: "#64748b",
                        }}
                      >
                        Distribusi rata-rata tampungan kontainer sampah di 5
                        zona kota
                      </p>
                    </div>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        background: "#f1f5f9",
                        padding: "4px 10px",
                        borderRadius: "8px",
                        fontWeight: 700,
                        color: "#475569",
                      }}
                    >
                      Total {totalTpsCount} TPS Aktif
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: "16px",
                    }}
                  >
                    {regionStats.map((reg) => (
                      <div
                        key={reg.name}
                        style={{
                          background: "#f8fafc",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          padding: "16px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: "6px",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.88rem",
                                fontWeight: 800,
                                color: "#0f172a",
                              }}
                            >
                              {(() => {
                                const RegIcon = reg.icon;
                                return (
                                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                    {typeof RegIcon === "function" ? <RegIcon size={16} /> : null}
                                    <span>{reg.name}</span>
                                  </span>
                                );
                              })()}
                            </span>
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 800,
                                padding: "2px 6px",
                                borderRadius: "4px",
                                background:
                                  reg.statusColor === "#10b981"
                                    ? "#f0fdf4"
                                    : "#f1f5f9",
                                color: reg.statusColor,
                              }}
                            >
                              {reg.statusText}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: "0.72rem",
                              color: "#64748b",
                              marginBottom: "12px",
                            }}
                          >
                            {reg.desc}
                          </div>
                        </div>

                        <div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-end",
                              marginBottom: "6px",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.75rem",
                                color: "#475569",
                                fontWeight: 600,
                              }}
                            >
                              {reg.totalTps} TPS
                            </span>
                            <strong
                              style={{
                                fontSize: "1.1rem",
                                fontWeight: 900,
                                color: reg.statusColor,
                              }}
                            >
                              {reg.avgCapacity} m³
                            </strong>
                          </div>
                          <div
                            style={{
                              width: "100%",
                              height: "8px",
                              background: "#e2e8f0",
                              borderRadius: "999px",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${Math.min(
                                  (reg.avgCapacity / 20) * 100,
                                  100,
                                )}%`,
                                height: "100%",
                                background: reg.statusColor,
                                borderRadius: "999px",
                                transition: "width 0.4s ease",
                              }}
                            />
                          </div>
                          <div
                            style={{
                              fontSize: "0.7rem",
                              color: "#64748b",
                              marginTop: "4px",
                            }}
                          >
                            {reg.statusText}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* DUA GRID: RADAR TPS OVERLOAD & ADUAN WARGA */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(440px, 1fr))",
                    gap: "24px",
                    marginBottom: "28px",
                  }}
                >
                  {/* 1. RADAR TPS PRIORITAS PENGANGKUTAN */}
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "16px",
                      padding: "22px 24px",
                      boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "16px",
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            margin: 0,
                            fontSize: "1.05rem",
                            fontWeight: 800,
                            color: "#0f172a",
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}><IconAlert size={18} /> Radar Prioritas Pengangkutan (TPS Overload &ge; 80%)</span>
                        </h3>
                        <p
                          style={{
                            margin: "3px 0 0",
                            fontSize: "0.78rem",
                            color: "#64748b",
                          }}
                        >
                          TPS membutuhkan penugasan armada dump truck DLH segera
                        </p>
                      </div>
                      <span
                        style={{
                          background: "#fee2e2",
                          color: "#dc2626",
                          fontWeight: 800,
                          fontSize: "0.72rem",
                          padding: "3px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        DARURAT
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      {criticalTpsList.slice(0, 5).map((tps) => {
                        const isDispatched = dispatchedTpsList.includes(tps.id);
                        const pct = tps.kapasitasPersen || tps.capacity || 85;
                        return (
                          <div
                            key={tps.id}
                            style={{
                              border: "1px solid #fed7aa",
                              background: "#fffaf5",
                              borderRadius: "10px",
                              padding: "12px 14px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "12px",
                            }}
                          >
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                }}
                              >
                                <strong
                                  style={{
                                    fontSize: "0.88rem",
                                    color: "#0f172a",
                                  }}
                                >
                                  {tps.nama}
                                </strong>
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 800,
                                    background: "#ef4444",
                                    color: "#fff",
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  {pct}%
                                </span>
                              </div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#64748b",
                                  marginTop: "2px",
                                }}
                              >
                                Kec. {tps.kecamatan} &bull; {tps.wilayahKota}{" "}
                                &bull; Kapasitas: {tps.dayaTampungM3 || 12} m³
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDispatchTruck(tps)}
                              disabled={isDispatched}
                              style={{
                                background: isDispatched
                                  ? "#059669"
                                  : "#ea580c",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "8px",
                                padding: "8px 12px",
                                fontSize: "0.76rem",
                                fontWeight: 700,
                                cursor: isDispatched ? "default" : "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <span>{isDispatched ? <IconCheck size={14} /> : <IconAlert size={14} />}</span>
                              <span>
                                {isDispatched
                                  ? "Truk Ditugaskan"
                                  : "Disposisi Truk"}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. ADUAN & LAPORAN WARGA TERKINI */}
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "16px",
                      padding: "22px 24px",
                      boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "16px",
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            margin: 0,
                            fontSize: "1.05rem",
                            fontWeight: 800,
                            color: "#0f172a",
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}><IconMegaphone size={18} /> Aduan &amp; Laporan Warga Lapangan</span>
                        </h3>
                        <p
                          style={{
                            margin: "3px 0 0",
                            fontSize: "0.78rem",
                            color: "#64748b",
                          }}
                        >
                          Umpan balik real-time dari aplikasi warga SI-PETASAN
                        </p>
                      </div>
                      <span
                        style={{
                          background: "#ede9fe",
                          color: "#6d28d9",
                          fontWeight: 800,
                          fontSize: "0.72rem",
                          padding: "3px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        {pendingReports.length} Menunggu
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      {laporanList.slice(0, 4).map((lap) => {
                        const isDone = lap.status_tindak_lanjut === "Selesai";
                        return (
                          <div
                            key={lap.id}
                            style={{
                              border: `1px solid ${isDone ? "#e2e8f0" : "#fed7aa"}`,
                              background: isDone ? "#f8fafc" : "#ffffff",
                              borderRadius: "10px",
                              padding: "12px 14px",
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "space-between",
                              gap: "12px",
                            }}
                          >
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  marginBottom: "2px",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 800,
                                    background:
                                      lap.jenis_laporan === "Penuh"
                                        ? "#fee2e2"
                                        : "#fef3c7",
                                    color:
                                      lap.jenis_laporan === "Penuh"
                                        ? "#b91c1c"
                                        : "#b45309",
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  {lap.jenis_laporan}
                                </span>
                                <strong
                                  style={{
                                    fontSize: "0.84rem",
                                    color: "#0f172a",
                                  }}
                                >
                                  {lap.tps_nama || "TPS Surabaya"}
                                </strong>
                              </div>
                              <p
                                style={{
                                  margin: "4px 0 2px",
                                  fontSize: "0.78rem",
                                  color: "#475569",
                                  lineHeight: 1.35,
                                }}
                              >
                                {lap.deskripsi}
                              </p>
                              <span
                                style={{ fontSize: "0.7rem", color: "#94a3b8" }}
                              >
                                Dilaporkan:{" "}
                                {lap.tanggal_lapor
                                  ? lap.tanggal_lapor.includes("lalu")
                                    ? lap.tanggal_lapor
                                    : new Date(
                                        lap.tanggal_lapor,
                                      ).toLocaleDateString("id-ID")
                                  : "Baru saja"}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleResolveLaporan(lap.id)}
                              disabled={isDone}
                              style={{
                                background: isDone ? "#f1f5f9" : "#059669",
                                color: isDone ? "#64748b" : "#ffffff",
                                border: isDone ? "1px solid #cbd5e1" : "none",
                                borderRadius: "8px",
                                padding: "6px 10px",
                                fontSize: "0.74rem",
                                fontWeight: 700,
                                cursor: isDone ? "default" : "pointer",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {isDone ? "✓ Selesai" : "Tindak Lanjuti"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* DUA GRID BAWAH: WARGA TERBARU & JADWAL MINGGU INI */}
                <div className="admin-dashboard-grid">
                  <div className="admin-card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "14px",
                      }}
                    >
                      <h3 className="admin-card-title" style={{ margin: 0 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}><IconUsers size={18} /> Warga Terdaftar Terbaru</span>
                      </h3>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "#0284c7",
                          fontWeight: 700,
                        }}
                      >
                        Total: {wargas.length} Warga
                      </span>
                    </div>
                    <div className="recent-users-list">
                      {wargas.slice(0, 5).map((w) => (
                        <div key={w.id} className="recent-user-item">
                          <div className="recent-user-avatar">
                            {w.nama?.charAt(0) || "W"}
                          </div>
                          <div className="recent-user-info">
                            <div className="recent-user-name">{w.nama}</div>
                            <div className="recent-user-email">{w.email}</div>
                          </div>
                          <span className="status-pill status-aktif">
                            Aktif
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="admin-card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "14px",
                      }}
                    >
                      <h3 className="admin-card-title" style={{ margin: 0 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}><IconCalendar size={18} /> Jadwal Pengambilan Minggu Ini</span>
                      </h3>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "#ea580c",
                          fontWeight: 700,
                        }}
                      >
                        {jadwals.length} Rute
                      </span>
                    </div>
                    <div className="tps-realtime-list">
                      {jadwals.slice(0, 5).map((j) => (
                        <div key={j.id} className="tps-realtime-row">
                          <div className="tps-name-col">
                            <span>{j.hari}</span>
                          </div>
                          <div
                            style={{
                              flex: 1,
                              fontSize: "0.85rem",
                              color: "#64748b",
                            }}
                          >
                            {j.area} &bull; {j.waktu_mulai}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

        {/* PETA TPS */}
        {activeMenu === "peta-tps" && (
          <div className="admin-content-view">
            <TpsMapSuperadmin
              tpsList={tpsList}
              onTpsClick={(tps) => {
                if (tps && typeof tps === "object" && tps.id) {
                  const lat = Number(tps.latitude);
                  const lng = Number(tps.longitude);
                  setSelectedTpsDetail({
                    ...tps,
                    lat:
                      tps.latitude != null && Number.isFinite(lat) ? lat : null,
                    lng:
                      tps.longitude != null && Number.isFinite(lng)
                        ? lng
                        : null,
                  });
                }
              }}
            />
          </div>
        )}

        {/* KELOLA WARGA */}
        {activeMenu === "warga" && (
          <div className="admin-content-view">
            <div className="admin-card full-table-card">
              <div className="table-header-row">
                <h3 className="admin-card-title">Daftar Warga (Read-only)</h3>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>NAMA</th>
                      <th>EMAIL</th>
                      <th>NO. HP</th>
                      <th>TOTAL POIN</th>
                      <th>BERGABUNG</th>
                    </tr>
                  </thead>
                  <tbody>
                    {wargas.map((w) => (
                      <tr key={w.id}>
                        <td>
                          <div className="user-name-cell">
                            <span className="table-avatar">
                              {w.nama?.charAt(0) || "W"}
                            </span>
                            <span>{w.nama}</span>
                          </div>
                        </td>
                        <td className="text-muted">{w.email}</td>
                        <td className="text-muted">{w.no_hp || "—"}</td>
                        <td>
                          <strong>{w.total_poin} pts</strong>
                        </td>
                        <td className="text-muted">
                          {w.created_at
                            ? new Date(w.created_at).toLocaleDateString("id-ID")
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* JADWAL */}
        {activeMenu === "jadwal" && (
          <div className="admin-content-view">
            <div className="admin-card full-table-card">
              <div className="table-header-row jadwal-header-row">
                <div>
                  <h3 className="admin-card-title jadwal-card-title">
                    Jadwal Pengambilan Sampah
                  </h3>
                  <p className="jadwal-subtitle">
                    Jadwal disusun per kecamatan dan kelurahan agar rute
                    pengambilan sampah lebih teratur.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-add-primary"
                  onClick={() => setShowAddJadwalModal(true)}
                >
                  + Tambah Jadwal
                </button>
              </div>

              <div className="jadwal-filter-bar">
                <div className="jadwal-filter-field jadwal-filter-search">
                  <label htmlFor="jadwal-search">Cari Jadwal</label>
                  <input
                    id="jadwal-search"
                    type="search"
                    placeholder="Cari hari, area, petugas..."
                    value={jadwalSearch}
                    onChange={(e) => setJadwalSearch(e.target.value)}
                  />
                </div>
                <div className="jadwal-filter-field">
                  <label htmlFor="jadwal-filter-kec">Kecamatan</label>
                  <select
                    id="jadwal-filter-kec"
                    value={jadwalViewKec}
                    onChange={(e) => {
                      setJadwalViewKec(e.target.value);
                      setJadwalViewKel("");
                    }}
                  >
                    <option value="">Semua Kecamatan</option>
                    {jadwalKecamatanNames.map((nama) => (
                      <option key={nama} value={nama}>
                        {nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="jadwal-filter-field">
                  <label htmlFor="jadwal-filter-kel">Kelurahan</label>
                  <select
                    id="jadwal-filter-kel"
                    value={jadwalViewKel}
                    disabled={!jadwalViewKec}
                    onChange={(e) => setJadwalViewKel(e.target.value)}
                  >
                    <option value="">
                      {jadwalViewKec ? "Semua Kelurahan" : "Pilih kecamatan dulu"}
                    </option>
                    {jadwalViewKelOptions.map((k) => (
                      <option key={k.id || k.nama} value={k.nama}>
                        {k.nama}
                      </option>
                    ))}
                  </select>
                </div>
                {isJadwalFilterActive && (
                  <button
                    type="button"
                    className="jadwal-filter-reset"
                    onClick={() => {
                      setJadwalSearch("");
                      setJadwalViewKec("");
                      setJadwalViewKel("");
                    }}
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              <div className="jadwal-summary-row">
                <span className="jadwal-summary-chip">
                  <strong>{filteredJadwals.length}</strong> Jadwal
                </span>
                <span className="jadwal-summary-chip">
                  <strong>{jadwalGroups.length}</strong> Kecamatan
                </span>
                <span className="jadwal-summary-chip">
                  <strong>{jadwalKelurahanCount}</strong> Kelurahan
                </span>
              </div>

              {jadwalGroups.length === 0 ? (
                <div className="jadwal-empty-state">
                  <div className="jadwal-empty-icon">
                    <IconCalendar size={30} />
                  </div>
                  <h4>
                    {jadwals.length === 0
                      ? "Belum ada jadwal pengambilan sampah"
                      : "Tidak ada jadwal yang cocok dengan filter"}
                  </h4>
                  <p>
                    {jadwals.length === 0
                      ? "Tambahkan jadwal pertama dan pilih kecamatan serta kelurahan yang dilayani."
                      : "Coba ubah kecamatan, kelurahan, atau kata kunci pencarian."}
                  </p>
                  {isJadwalFilterActive ? (
                    <button
                      type="button"
                      className="btn-add-primary"
                      onClick={() => {
                        setJadwalSearch("");
                        setJadwalViewKec("");
                        setJadwalViewKel("");
                      }}
                    >
                      Reset Filter
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-add-primary"
                      onClick={() => setShowAddJadwalModal(true)}
                    >
                      + Tambah Jadwal
                    </button>
                  )}
                </div>
              ) : (
                <div className="jadwal-group-list">
                  {jadwalGroups.map((group) => (
                    <section
                      className="jadwal-kec-card"
                      key={group.kecamatan}
                    >
                      <div className="jadwal-kec-header">
                        <div className="jadwal-kec-title-wrap">
                          <span className="jadwal-kec-icon">
                            <IconMap size={18} />
                          </span>
                          <div>
                            <h4 className="jadwal-kec-title">
                              Kecamatan {group.kecamatan}
                            </h4>
                            <p className="jadwal-kec-meta">
                              {group.kelurahanList.length} kelurahan &middot;{" "}
                              {group.total} jadwal
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="jadwal-kel-list">
                        {group.kelurahanList.map((sub) => (
                          <div
                            className="jadwal-kel-block"
                            key={`${group.kecamatan}-${sub.kelurahan}`}
                          >
                            <div className="jadwal-kel-header">
                              <div className="jadwal-kel-title">
                                <IconBuilding size={15} />
                                <span>Kelurahan {sub.kelurahan}</span>
                                <span className="jadwal-kel-count">
                                  {sub.items.length} jadwal
                                </span>
                              </div>
                            </div>

                            <div className="admin-table-wrap">
                              <table className="admin-table jadwal-table">
                                <thead>
                                  <tr>
                                    <th>HARI</th>
                                    <th>AREA / ZONA</th>
                                    <th>WAKTU</th>
                                    <th>PETUGAS</th>
                                    <th>TIPE</th>
                                    <th>AKSI</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sub.items.map((j) => (
                                    <tr
                                      key={j.id}
                                      className={
                                        j.hari === todayName ? "is-today" : ""
                                      }
                                    >
                                      <td>
                                        <div className="jadwal-day-cell">
                                          <strong>{j.hari}</strong>
                                          {j.hari === todayName && (
                                            <span className="jadwal-today-badge">
                                              Hari ini
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                      <td>{j.area || "—"}</td>
                                      <td className="text-mono">
                                        {j.waktu_mulai} - {j.waktu_selesai}
                                      </td>
                                      <td>{j.petugas || "—"}</td>
                                      <td>
                                        <span
                                          className={`status-pill ${
                                            j.tipe === "Libur"
                                              ? "status-nonaktif"
                                              : j.tipe === "Besar"
                                                ? "status-menunggu"
                                                : "status-aktif"
                                          }`}
                                        >
                                          {j.tipe}
                                        </span>
                                      </td>
                                      <td>
                                        <div className="action-buttons-cell">
                                          <button
                                            type="button"
                                            className="btn-table-delete"
                                            onClick={() =>
                                              handleDeleteJadwal(j.id)
                                            }
                                          >
                                            &times; Hapus
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* LAPORAN WARGA */}
        {activeMenu === "laporan" && (
          <div className="admin-content-view">
            <div className="admin-card full-table-card">
              <div className="table-header-row">
                <h3 className="admin-card-title">Laporan Warga</h3>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>WAKTU</th>
                      <th>PELAPOR</th>
                      <th>TPS</th>
                      <th>KATEGORI</th>
                      <th>DESKRIPSI</th>
                      <th>STATUS</th>
                      <th>AKSI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {laporanList.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                          Tidak ada laporan warga
                        </td>
                      </tr>
                    ) : (
                      laporanList.map((l) => (
                        <tr key={l.id}>
                          <td className="text-muted">
                            {l.tanggal_lapor ? new Date(l.tanggal_lapor).toLocaleString('id-ID') : '-'}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{l.nama_pelapor || '-'}</div>
                            {l.no_hp_pelapor && (
                              <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{l.no_hp_pelapor}</div>
                            )}
                          </td>
                          <td style={{ fontWeight: 600 }}>{l.tps_nama || 'TPS #' + l.tps_id}</td>
                          <td>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '999px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                background:
                                  l.jenis_laporan === 'Penuh' ? '#fee2e2' :
                                  l.jenis_laporan === 'Rusak' ? '#fef3c7' :
                                  l.jenis_laporan === 'Tidak Terawat' ? '#e0e7ff' : '#f3f4f6',
                                color:
                                  l.jenis_laporan === 'Penuh' ? '#dc2626' :
                                  l.jenis_laporan === 'Rusak' ? '#d97706' :
                                  l.jenis_laporan === 'Tidak Terawat' ? '#4f46e5' : '#374151',
                              }}
                            >
                              {l.jenis_laporan}
                            </span>
                          </td>
                          <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {l.deskripsi || '-'}
                          </td>
                          <td>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '999px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                background:
                                  l.status_tindak_lanjut === 'Selesai' ? '#dcfce7' :
                                  l.status_tindak_lanjut === 'Diproses' ? '#fef3c7' : '#fee2e2',
                                color:
                                  l.status_tindak_lanjut === 'Selesai' ? '#166534' :
                                  l.status_tindak_lanjut === 'Diproses' ? '#d97706' : '#dc2626',
                              }}
                            >
                              {l.status_tindak_lanjut}
                            </span>
                          </td>
                          <td>
                            {l.status_tindak_lanjut !== 'Selesai' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateLaporanStatus(l.id)}
                                style={{
                                  padding: '6px 12px',
                                  background: '#059669',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                {l.status_tindak_lanjut === 'Diproses' ? 'Selesai' : 'Proses'}
                              </button>
                            )}
                            {l.status_tindak_lanjut === 'Selesai' && (
                              <span style={{ color: '#16a34a', fontSize: '0.78rem', fontWeight: 600 }}>✓ Selesai</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CHAT */}
        {activeMenu === "chat" && <AdminChat />}
      </main>

      {/* MODAL: Detail TPS */}
      <TpsDetailModal
        tps={selectedTpsDetail}
        isOpen={Boolean(selectedTpsDetail)}
        onClose={() => setSelectedTpsDetail(null)}
      />

      {/* MODAL: Tambah Jadwal */}
      {showAddJadwalModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddJadwalModal(false)}
        >
          <div
            className="modal-dialog admin-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">Tambah Jadwal Pengambilan</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddJadwalModal(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddJadwal} style={{ padding: "24px" }}>
              <div className="form-group">
                <label className="form-label">Hari</label>
                <select
                  required
                  className="settings-input"
                  value={newJadwal.hari}
                  onChange={(e) =>
                    setNewJadwal({ ...newJadwal, hari: e.target.value })
                  }
                >
                  <option value="">Pilih Hari</option>
                  {[
                    "Senin",
                    "Selasa",
                    "Rabu",
                    "Kamis",
                    "Jumat",
                    "Sabtu",
                    "Minggu",
                  ].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Waktu Mulai</label>
                <input
                  type="time"
                  required
                  className="settings-input"
                  value={newJadwal.waktu_mulai}
                  onChange={(e) =>
                    setNewJadwal({ ...newJadwal, waktu_mulai: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Waktu Selesai</label>
                <input
                  type="time"
                  required
                  className="settings-input"
                  value={newJadwal.waktu_selesai}
                  onChange={(e) =>
                    setNewJadwal({
                      ...newJadwal,
                      waktu_selesai: e.target.value,
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Area/Zona</label>
                <input
                  type="text"
                  required
                  placeholder="RT 01-03 Jl. Mawar"
                  className="settings-input"
                  value={newJadwal.area}
                  onChange={(e) =>
                    setNewJadwal({ ...newJadwal, area: e.target.value })
                  }
                />
              </div>
              <div style={{display:"flex",gap:"12px"}}>
                <div className="form-group" style={{flex:1}}>
                  <label className="form-label">Kecamatan</label>
                  <select
                    required
                    className="settings-input"
                    value={newJadwal.kecamatan}
                    onChange={(e) =>
                      setNewJadwal({ ...newJadwal, kecamatan: e.target.value, kelurahan: "" })
                    }
                  >
                    <option value="">Pilih Kecamatan</option>
                    {jadwalKecamatanNames.map((nama) => (
                      <option key={nama} value={nama}>{nama}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{flex:1}}>
                  <label className="form-label">Kelurahan</label>
                  <select
                    className="settings-input"
                    value={newJadwal.kelurahan}
                    onChange={(e) =>
                      setNewJadwal({ ...newJadwal, kelurahan: e.target.value })
                    }
                  >
                    <option value="">Pilih Kelurahan (opsional)</option>
                    {modalKelOptions.map((k) => (
                      <option key={k.id || k.nama} value={k.nama}>
                        {k.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Nama Petugas</label>
                <input
                  type="text"
                  required
                  placeholder="Nama petugas"
                  className="settings-input"
                  value={newJadwal.petugas}
                  onChange={(e) =>
                    setNewJadwal({ ...newJadwal, petugas: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tipe</label>
                <select
                  className="settings-input"
                  value={newJadwal.tipe}
                  onChange={(e) =>
                    setNewJadwal({ ...newJadwal, tipe: e.target.value })
                  }
                >
                  <option value="Rutin">Rutin</option>
                  <option value="Besar">Besar</option>
                  <option value="Libur">Libur</option>
                </select>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "flex-end",
                  marginTop: "24px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowAddJadwalModal(false)}
                  style={{
                    padding: "10px 18px",
                    background: "#1b2942",
                    color: "#cbd5e1",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-add-primary"
                  disabled={isLoading}
                >
                  {isLoading ? "Menyimpan..." : "Simpan Jadwal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
