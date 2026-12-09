import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import "./WargaPanel.css";
import { 
  IconStar, 
  IconTruck, 
  IconRecycle, 
  IconTrash, 
  IconLeaf, 
  IconLightbulb, 
  IconCheck, 
  IconAlert, 
  IconInfo, 
  IconMapPin, 
  IconCompass, 
  IconCamera, 
  IconMegaphone,
  IconPlus,
  IconMinus,
  IconX
} from "./common/AppIcons";
import { api, API_BASE_URL } from "../api/client";
import danaLogoImg from "../assets/ewallet/dana.png";
import ovoLogoImg from "../assets/ewallet/ovo_badge.png";
import gopayLogoImg from "../assets/ewallet/gopay.png";
import logoSipetasanImg from "../assets/images/logo_sipetasan.png";
import shopeepayLogoImg from "../assets/ewallet/shopeepay.png";
import KelurahanMap from "./KelurahanMap";
import WargaChat from "./WargaChat";
import LaporanWargaModal from "./LaporanWargaModal";
import { gabungAlamat, pecahAlamat, MAKS_ALAMAT } from "../utils/alamat";


console.log("API BASE URL:", API_BASE_URL);
// Mengatasi URL foto Supabase dan URL foto lokal/relatif
const resolveFotoUrl = (fotoUrl) => {
  if (!fotoUrl) return "";

  let url = String(fotoUrl).trim();

  // Perbaiki URL https// yang salah
  url = url.replace(/^(https?)\/\//i, "$1://");

  // URL Supabase langsung digunakan
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  // Path relatif menggunakan alamat backend
  return `${API_BASE_URL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
};

// Real Scannable QR Code Component
function RealQRCode({ text, size = 210, color = "#166534", onGenerated }) {
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (!text) return;

    QRCode.toDataURL(text, {
      width: Math.max(size * 2, 600),
      margin: 4,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M", 
    })
      .then((url) => {
        if (isMounted) {
          setDataUrl(url);
          if (onGenerated) onGenerated(url);
        }
      })
      .catch((err) => {
        console.error("Gagal generate real QR code:", err);
        if (isMounted) setError(err);
      });

    return () => {
      isMounted = false;
    };
  }, [text, size, color]);

  if (error) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#ef4444",
          fontSize: "0.8rem",
          textAlign: "center",
          padding: "10px",
        }}
      >
        Gagal memuat QR Code
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#94a3b8",
          fontSize: "0.82rem",
        }}
      >
        Membuat QR Asli...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt="Kode QR Asli Validasi SI-PETASAN"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: "block",
        borderRadius: "6px",
        objectFit: "contain",
      }}
    />
  );
}

// Data types for plastic in Setor & Panduan
const PLASTIC_TYPES = [
  {
    id: "pete",
    code: "PETE",
    name: "PET / PETE",
    sub: "Botol air minum, botol minuman",
    rate: 50,
    color: "#0284c7",
  },
  {
    id: "hdpe",
    code: "HDPE",
    name: "HDPE",
    sub: "Galon, jerigen, botol deterjen",
    rate: 45,
    color: "#16a34a",
  },
  {
    id: "pvc",
    code: "PVC",
    name: "PVC",
    sub: "Pipa, selang, kemasan bening",
    rate: 30,
    color: "#9333ea",
  },
  {
    id: "ldpe",
    code: "LDPE",
    name: "LDPE",
    sub: "Kantong kresek, plastik wrap",
    rate: 25,
    color: "#ea580c",
  },
  {
    id: "pp",
    code: "PP",
    name: "PP",
    sub: "Tutup botol, sedotan, ember",
    rate: 40,
    color: "#dc2626",
  },
  {
    id: "ps",
    code: "PS",
    name: "PS / Styrofoam",
    sub: "Gelas plastik, kotak styrofoam",
    rate: 15,
    color: "#854d0e",
  },
  {
    id: "other",
    code: "OTHER",
    name: "Lainnya (ABS, PC, dll)",
    sub: "Casing elektronik, helm, galon PC",
    rate: 20,
    color: "#334155",
  },
];

// Pilihan Paket E-Wallet Tukar Reward (Sesuai Gambar Figma)
const E_WALLET_PACKAGES = [
  {
    id: "pkg-10k",
    nominal: "Rp10.000",
    title: "Saldo Rp10.000",
    desc: "Cocok untuk transaksi harian dan pembayaran digital.",
    stock: 40,
    points: 200,
    themeColor: "#10b981",
    bgColor: "#ecfdf5",
    borderColor: "#d1fae5",
    tagColor: "#10b981",
  },
  {
    id: "pkg-25k",
    nominal: "Rp25.000",
    title: "Saldo Rp25.000",
    desc: "Tukarkan ke layanan e-wallet pilihanmu.",
    stock: 28,
    points: 500,
    themeColor: "#3b82f6",
    bgColor: "#eff6ff",
    borderColor: "#dbeafe",
    tagColor: "#3b82f6",
  },
  {
    id: "pkg-50k",
    nominal: "Rp50.000",
    title: "Saldo Rp50.000",
    desc: "Lebih hemat 50 poin untuk nominal lebih besar.",
    stock: 18,
    points: 950,
    themeColor: "#0d9488",
    bgColor: "#f0fdfa",
    borderColor: "#ccfbf1",
    tagColor: "#0d9488",
  },
  {
    id: "pkg-100k",
    nominal: "Rp100.000",
    title: "Saldo Rp100.000",
    desc: "Pilihan saldo tertinggi untuk warga aktif.",
    stock: 8,
    points: 1800,
    themeColor: "#f97316",
    bgColor: "#fff7ed",
    borderColor: "#ffedd5",
    tagColor: "#f97316",
  },
];

// Real Official Logos for Indonesian E-Wallets from user-provided assets
function DanaLogo({ size = 34 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      <img
        src={danaLogoImg}
        alt="DANA"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
}

function OvoLogo({ size = 34 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      <img
        src={ovoLogoImg}
        alt="OVO"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
}

function GopayLogo({ size = 34 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      <img
        src={gopayLogoImg}
        alt="GoPay"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
}

function ShopeepayLogo({ size = 34 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      <img
        src={shopeepayLogoImg}
        alt="ShopeePay"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
}

// Opsi E-Wallet di Modal Konfirmasi (Dengan Logo Asli)
const EWALLET_OPTIONS = [
  {
    id: "DANA",
    name: "DANA",
    color: "#118EEA",
    bg: "#eff8ff",
    LogoComponent: DanaLogo,
  },
  {
    id: "OVO",
    name: "OVO",
    color: "#4C2A86",
    bg: "#fbf7ff",
    LogoComponent: OvoLogo,
  },
  {
    id: "GoPay",
    name: "GoPay",
    color: "#00AED6",
    bg: "#f0faff",
    LogoComponent: GopayLogo,
  },
  {
    id: "ShopeePay",
    name: "ShopeePay",
    color: "#EE4D2D",
    bg: "#fff5f3",
    LogoComponent: ShopeepayLogo,
  },
];

const DEFAULT_TUKAR_HISTORY = [
  {
    id: "TRX-6262",
    title: "GoPay - Saldo Rp10.000",
    date: "14 Okt 2026",
    points: 200,
    status: "Diproses",
  },
  {
    id: "TRX-2408",
    title: "Saldo DANA Rp25.000",
    date: "24 Agu 2026",
    points: 500,
    status: "Selesai",
  },
];

export default function WargaPanel({ onLogout, wargaId, currentUser }) {
  const [dbUser, setDbUser] = useState(currentUser || null);
  const [userData, setUserData] = useState(null);
  const [profileRegion, setProfileRegion] = useState(null);
  const [activeMenu, setActiveMenu] = useState(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash === "#dashboard" || hash === "#warga") return "dashboard";
    if (hash === "#jadwal") return "jadwal";
    if (hash === "#setor") return "setor";
    if (hash === "#tukar" || hash === "#tukar-reward" || hash === "#reward")
      return "tukar-reward";
    if (hash === "#panduan") return "panduan";
    if (hash === "#chat" || hash === "#chat-admin") return "chat";
    if (hash === "#tracking") return "tracking";
    if (hash === "#riwayat-pengambilan") return "riwayat-pengambilan";
    if (hash === "#profil" || hash === "#profil-pengaturan") return "profil";
    return "qr-status";
  });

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

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen]);

  useEffect(() => {
    const authUser = sessionStorage.getItem("auth_user");
    if (authUser) {
      try {
        setDbUser(JSON.parse(authUser));
      } catch (e) {}
    }
  }, [currentUser]);

  const activeUser = userData || dbUser || currentUser;
  const displayWargaName =
    activeUser?.nama_lengkap || activeUser?.nama || "Warga";
  const displayWargaEmail = activeUser?.email || "warga@sipetasan.com";
  const displayKecamatanRaw = profileRegion?.kecamatan || activeUser?.kecamatan || "";
  const displayKelurahanRaw = profileRegion?.kelurahan || activeUser?.kelurahan || "";
  const displayFotoProfil = activeUser?.foto_profil || null;
  const displayAvatar = displayWargaName.charAt(0).toUpperCase();

  // Helper to render avatar with photo support
  const renderAvatar = (size = "sm") => {
    const sizes = {
      sm: { width: "38px", height: "38px", fontSize: "1rem" },
      lg: { width: "48px", height: "48px", fontSize: "1.25rem" },
      xl: { width: "60px", height: "60px", fontSize: "1.5rem" },
      mobile: { width: "32px", height: "32px", fontSize: "1rem" },
    };
    const s = sizes[size] || sizes.sm;
    if (displayFotoProfil) {
      return (
        <img
          src={displayFotoProfil}
          alt={displayWargaName}
          style={{
            width: s.width,
            height: s.height,
            borderRadius: "50%",
            objectFit: "cover",
            display: "block",
          }}
        />
      );
    }
    return (
      <div
        style={{
          width: s.width,
          height: s.height,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: s.fontSize,
          background: "#166534",
          color: "#fff",
        }}
      >
        {displayAvatar}
      </div>
    );
  };

  const [selectedKelurahan, setSelectedKelurahan] = useState(() => {
    return displayKelurahanRaw || "";
  });

  useEffect(() => {
    if (displayKelurahanRaw) {
      setSelectedKelurahan(displayKelurahanRaw);
    }
  }, [displayKelurahanRaw]);

  const [currentDateFormatted, setCurrentDateFormatted] = useState("");

  useEffect(() => {
    const now = new Date();
    const options = {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    };
    setCurrentDateFormatted(now.toLocaleDateString("id-ID", options));
  }, []);

  const [points, setPoints] = useState(0);
  const [tukarHistory, setTukarHistory] = useState(() => {
    try {
      const saved = sessionStorage.getItem("sipetasan_tukar_history");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_TUKAR_HISTORY;
  });
  const [selectedRewardPkg, setSelectedRewardPkg] = useState(null);
  const [showTukarModal, setShowTukarModal] = useState(false);
  const [selectedEwallet, setSelectedEwallet] = useState(null);
  const [modalStep, setModalStep] = useState("select-ewallet"); // 'select-ewallet' | 'fill-form'
  const [ewalletPhone, setEwalletPhone] = useState("");
  const [ewalletAccountName, setEwalletAccountName] = useState("");
  const [ewalletNotes, setEwalletNotes] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [totalSetoran, setTotalSetoran] = useState(0);
  const [totalKg, setTotalKg] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scheduleItems, setScheduleItems] = useState([]);
  // Multi-item plastic selection for Setor & Reward:
  // selectedPlastics is an object mapping plastic id to weight string: { [plasticId]: stringWeight }
  // e.g. { pete: "2.5", hdpe: "1.0" }
  const [selectedPlastics, setSelectedPlastics] = useState({});
  const [depositSuccessMsg, setDepositSuccessMsg] = useState("");

  // Helper functions for multi-item plastic selection in Setor & Reward
  const handleTogglePlastic = (plasticId) => {
    setSelectedPlastics((prev) => {
      const next = { ...prev };
      if (next[plasticId] !== undefined) {
        delete next[plasticId];
      } else {
        next[plasticId] = "1.0";
      }
      return next;
    });
  };

  const handlePlasticWeightChange = (plasticId, val) => {
    setSelectedPlastics((prev) => ({
      ...prev,
      [plasticId]: val,
    }));
  };

  const handleAdjustPlasticWeight = (plasticId, delta) => {
    setSelectedPlastics((prev) => {
      const current = parseFloat(prev[plasticId]) || 0;
      const nextVal = Math.max(0.1, parseFloat((current + delta).toFixed(1)));
      return {
        ...prev,
        [plasticId]: String(nextVal),
      };
    });
  };

  const selectedPlasticList = useMemo(() => {
    return Object.entries(selectedPlastics)
      .map(([id, weightStr]) => {
        const plastic = PLASTIC_TYPES.find((p) => p.id === id);
        const weight = parseFloat(weightStr) || 0;
        const rate = plastic?.rate || 0;
        const points = Math.round(weight * rate);
        return {
          ...plastic,
          weightStr,
          weight,
          points,
        };
      })
      .filter((item) => item.id);
  }, [selectedPlastics]);

  const totalDepositWeight = useMemo(() => {
    return parseFloat(
      selectedPlasticList.reduce((sum, item) => sum + item.weight, 0).toFixed(1)
    );
  }, [selectedPlasticList]);

  const totalDepositPoints = useMemo(() => {
    return selectedPlasticList.reduce((sum, item) => sum + item.points, 0);
  }, [selectedPlasticList]);

  const isDepositValid =
    selectedPlasticList.length > 0 &&
    selectedPlasticList.every((item) => item.weight > 0);

  const [allTps, setAllTps] = useState([]);
  const [tpsLoading, setTpsLoading] = useState(false);
  const [tpsError, setTpsError] = useState("");

  // The backend derives the district from the authenticated resident profile.
  useEffect(() => {
    let active = true;
    async function loadTps() {
      setTpsLoading(true);
      setTpsError("");
      try {
        const { data } = await api.get("/api/tps/warga");
        if (!Array.isArray(data?.tps) || !data?.wilayah_warga) {
          throw new Error("Format data TPS warga dari server tidak valid.");
        }
        if (!active) return;

        const normalized = data.tps.map((tps) => {
          const percentage = tps.persentase_kapasitas == null
            ? null
            : Number(tps.persentase_kapasitas);
          const statusColor = tps.status_kapasitas === "Aman"
            ? "green"
            : tps.status_kapasitas === "Waspada"
              ? "yellow"
              : tps.status_kapasitas === "Kritis"
                ? "red"
                : "gray";
          return {
            ...tps,
            lat: tps.latitude == null ? null : Number(tps.latitude),
            lng: tps.longitude == null ? null : Number(tps.longitude),
            kelurahanList: Array.isArray(tps.kelurahan_list) ? tps.kelurahan_list : [],
            dayaTampungM3: tps.daya_tampung_m3,
            jenisTps: tps.jenis_tps,
            jumlahContainer: tps.jumlah_container,
            capacity: Number.isFinite(percentage) ? percentage : null,
            remainingPercent: tps.persentase_tersisa == null ? null : Number(tps.persentase_tersisa),
            volumeActualM3: tps.volume_aktual_m3 == null ? null : Number(tps.volume_aktual_m3),
            lastMonitoringAt: tps.waktu_monitoring_terakhir,
            statusColor,
            statusText: tps.status_kapasitas || "Belum ada monitoring terverifikasi",
            dotColor: statusColor === "green"
              ? "#16a34a"
              : statusColor === "yellow"
                ? "#f59e0b"
                : statusColor === "red"
                  ? "#ef4444"
                  : "#94a3b8",
          };
        });
        setProfileRegion(data.wilayah_warga);
        setAllTps(normalized);
      } catch (error) {
        if (!active) return;
        console.error("Error loading resident TPS:", error);
        setAllTps([]);
        setTpsError(error?.response?.data?.detail || error.message || "Gagal memuat TPS dari server.");
      } finally {
        if (active) setTpsLoading(false);
      }
    }
    loadTps();
    return () => {
      active = false;
    };
  }, []);

  const kelurahanTpsList = useMemo(() => allTps, [allTps]);

  const [selectedTpsId, setSelectedTpsId] = useState("");

  useEffect(() => {
    if (kelurahanTpsList.length > 0) {
      if (
        !selectedTpsId ||
        !kelurahanTpsList.some((t) => String(t.id) === String(selectedTpsId))
      ) {
        setSelectedTpsId(kelurahanTpsList[0].id);
      }
    } else if (selectedTpsId) {
      setSelectedTpsId("");
    }
  }, [kelurahanTpsList, selectedTpsId]);

  const selectedTps = useMemo(() => {
    return (
      kelurahanTpsList.find((t) => String(t.id) === String(selectedTpsId)) ||
      kelurahanTpsList[0] ||
      null
    );
  }, [kelurahanTpsList, selectedTpsId]);

  // Riwayat Pengambilan Sampah state
  const [scanHistory, setScanHistory] = useState([]);
  const [showScanFotoModal, setShowScanFotoModal] = useState(false);
  const [selectedScanFoto, setSelectedScanFoto] = useState("");

  // =========================================================
  // QR & STATUS VALIDASI STATE - Real API Data
  // =========================================================
  const [currentSetoran, setCurrentSetoran] = useState(null); // Latest active setoran for QR status
  const [setoranHistory, setSetoranHistory] = useState([]); // All setoran for riwayat
  const [qrPollingInterval, setQrPollingInterval] = useState(null);
  const [showRincianModal, setShowRincianModal] = useState(false);

  // =========================================================
  // PROFIL & PENGATURAN STATE
  // =========================================================
  const [profileForm, setProfileForm] = useState({
    nama: "",
    no_hp: "",
    alamat_rumah: "",
    rt: "",
    rw: "",
    patokan: "",
    kecamatan: "",
    kelurahan: "",
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null); // { type, text }
  const [kecamatanOptions, setKecamatanOptions] = useState([]);
  const [kelurahanOptions, setKelurahanOptions] = useState([]);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const showLaporanModalState = useState(false);
  const showLaporanModal = showLaporanModalState[0];
  const setShowLaporanModal = showLaporanModalState[1];

  const [modalMode, setModalMode] = useState("edit");
  const [activeModalTab, setActiveModalTab] = useState("utama");
  const [rincianForm, setRincianForm] = useState({});
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemValue, setNewItemValue] = useState("");
  const [showQrPreviewModal, setShowQrPreviewModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [showPermanentQrPreviewModal, setShowPermanentQrPreviewModal] = useState(false);
  const [permanentQrDataUrl, setPermanentQrDataUrl] = useState("");
  const [copyPermanentFeedback, setCopyPermanentFeedback] = useState(false);

  // Alur validasi step calculation (1: Laporan, 2: Dipindai, 3: Diperiksa)
  const alurStep = useMemo(() => {
    if (!currentSetoran) return 1;
    const st = (currentSetoran.status || "").toLowerCase();
    if (
      st.includes("selesai") ||
      st.includes("sudah") ||
      st.includes("validasi")
    )
      return 3;
    if (
      st.includes("proses") ||
      (currentSetoran.berat_aktual_kg && currentSetoran.berat_aktual_kg > 0)
    )
      return 2;
    return 1;
  }, [currentSetoran]);

  // Helper: Check if setoran is completed/verified
  const isSetoranCompleted = (setoran) => {
    if (!setoran) return false;
    const st = (setoran.status || "").toLowerCase();
    return st.includes("selesai") || st.includes("sudah") || st.includes("validasi");
  };

  // Permanent QR Payload - Based on user's persistent QR token
  // Format: SIPETASAN:WARGA-<qr_token> => Permanent QR for warga (printed on trash bin/fence)
  const permanentQrText = useMemo(() => {
    if (userData?.qr_token) {
      return `SIPETASAN:WARGA-${userData.qr_token}`;
    }
    return null;
  }, [userData]);

  // Legacy QR for backward compatibility (setoran-specific)
  const legacyQrText = useMemo(() => {
    if (currentSetoran?.qr_code) {
      return `SIPETASAN:${currentSetoran.qr_code}`;
    }
    return null;
  }, [currentSetoran]);

  // Legacy QR Data URL
  const [legacyQrDataUrl, setLegacyQrDataUrl] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleOpenEditModal = () => {
    setModalMode("edit");
    setActiveModalTab("utama");
    setRincianForm(currentSetoran || {});
    setShowRincianModal(true);
  };

  const handleOpenTambahModal = () => {
    setModalMode("tambah");
    setActiveModalTab("tambah-item");
    setRincianForm(currentSetoran || {});
    setNewItemLabel("");
    setNewItemValue("");
    setShowRincianModal(true);
  };

  const handleSaveRincian = (e) => {
    e.preventDefault();
    setShowRincianModal(false);
    showToast("Data rincian diperbarui.");
  };

  const handleAddExtraItem = () => {
    if (!newItemLabel.trim() || !newItemValue.trim()) return;
    setNewItemLabel("");
    setNewItemValue("");
    showToast("Item ditambahkan.");
  };

  const handleRemoveExtraItem = () => {
    showToast("Item dihapus.");
  };

  const handleCopyQrText = async () => {
    if (!legacyQrText) {
      showToast("QR code tidak tersedia untuk setoran ini");
      return;
    }
    try {
      await navigator.clipboard.writeText(legacyQrText);
      setCopyFeedback(true);
      showToast("📋 Isi data QR berhasil disalin ke clipboard!");
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch {
      showToast("Gagal menyalin teks");
    }
  };

  const handleDownloadQr = () => {
    if (!legacyQrText || !qrDataUrl) {
      showToast("QR code tidak tersedia untuk setoran ini");
      return;
    }
    const a = document.createElement("a");
    a.href = qrDataUrl;
    const kode = currentSetoran?.qr_code || "VALIDASI";
    a.download = `QR-SIPETASAN-${kode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("⬇️ Kode QR berhasil diunduh!");
  };

  // Permanent QR Handlers
  const handleCopyPermanentQrText = async () => {
    if (!permanentQrText) {
      showToast("QR permanen belum tersedia");
      return;
    }
    try {
      await navigator.clipboard.writeText(permanentQrText);
      setCopyPermanentFeedback(true);
      showToast("📋 Isi data QR permanen berhasil disalin!");
      setTimeout(() => setCopyPermanentFeedback(false), 2000);
    } catch {
      showToast("Gagal menyalin teks");
    }
  };

  const handleDownloadPermanentQr = () => {
    if (!permanentQrText || !permanentQrDataUrl) {
      showToast("QR permanen belum tersedia");
      return;
    }
    const a = document.createElement("a");
    a.href = permanentQrDataUrl;
    a.download = `QR-SIPETASAN-PERMANEN-${userData?.id || "WARGA"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("⬇️ QR Kode Permanen berhasil diunduh!");
  };

  const handleQuickPreset = (type) => {
    if (type === "default") {
      setRincianForm({
        kodeValidasi: "SP-2025-0042",
        beratDilaporkan: "3.5 kg",
        beratAktual: "Menunggu timbang",
        kondisiSampah: "Menunggu pemeriksaan",
        jenisSampah: "PETE, HDPE",
        status: "Menunggu pengambilan",
        catatanPetugas: "",
        itemsTambahan: [],
      });
    } else if (type === "verified") {
      setRincianForm({
        kodeValidasi: "SP-2025-0042",
        beratDilaporkan: "3.5 kg",
        beratAktual: "3.8 kg",
        kondisiSampah: "Bersih & Terpilah",
        jenisSampah: "PETE, HDPE",
        status: "Sudah Divalidasi / Selesai",
        catatanPetugas:
          "Sampah terpilah bersih tanpa sisa cairan. Poin reward penuh.",
        itemsTambahan: [
          { label: "Petugas Lapangan", value: "Hendra (Armada 02)" },
        ],
      });
    } else if (type === "process") {
      setRincianForm({
        ...rincianForm,
        status: "Sedang Diproses Petugas",
        kondisiSampah: "Dalam Pemeriksaan Lapangan",
      });
    }
  };

  // Sync with hash changes
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === "#qr" || hash === "#qr-status" || hash === "#validasi")
        setActiveMenu("qr-status");
      else if (hash === "#jadwal") setActiveMenu("jadwal");
      else if (hash === "#setor") setActiveMenu("setor");
      else if (
        hash === "#tukar" ||
        hash === "#tukar-reward" ||
        hash === "#reward"
      )
        setActiveMenu("tukar-reward");
      else if (hash === "#panduan") setActiveMenu("panduan");
      else if (hash === "#chat" || hash === "#chat-admin")
        setActiveMenu("chat");
      else if (hash === "#tracking") setActiveMenu("tracking");
      else if (hash === "#profil" || hash === "#profil-pengaturan")
        setActiveMenu("profil");
      else if (hash === "#dashboard" || hash === "#warga")
        setActiveMenu("dashboard");
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const getFormattedDate = () => {
    const kel = displayKelurahanRaw
      ? `Kelurahan ${displayKelurahanRaw}`
      : "Kelurahan Sukamaju";
    return `${kel} \u2022 ${currentDateFormatted || "Rabu, 14 Oktober 2026"}`;
  };

  // Buka modal konfirmasi penukaran e-wallet
  const handleOpenTukarModal = (pkg) => {
    if (points < pkg.points) return;
    setSelectedRewardPkg(pkg);
    setSelectedEwallet(null);
    setModalStep("select-ewallet");
    setEwalletPhone(activeUser?.no_hp || "");
    setEwalletAccountName(displayWargaName || "");
    setEwalletNotes("");
    setShowTukarModal(true);
  };

  // Pilih E-Wallet dan langsung lanjutkan ke Formulir Pengisian
  const handleSelectEwallet = (walletId) => {
    setSelectedEwallet(walletId);
    setModalStep("fill-form");
  };

  // Konfirmasi penukaran setelah mengisi formulir
  const handleConfirmTukar = async () => {
    if (!selectedRewardPkg || !selectedEwallet) return;

    const phoneTrimmed = ewalletPhone.trim();
    if (!phoneTrimmed || phoneTrimmed.length < 8) {
      showToast("⚠️ Masukkan nomor HP / E-Wallet yang valid.");
      return;
    }

    const nameTrimmed = ewalletAccountName.trim();
    if (!nameTrimmed) {
      showToast("⚠️ Masukkan nama lengkap pemilik akun e-wallet.");
      return;
    }

    if (points < selectedRewardPkg.points) {
      showToast("⚠️ Poin tidak mencukupi untuk penukaran ini.");
      return;
    }

    setIsRedeeming(true);
    const cost = selectedRewardPkg.points;
    const newRemainingPts = Math.max(0, points - cost);
    const storedUserId = sessionStorage.getItem("user_id");
    const actualWargaId = storedUserId || wargaId;

    try {
      await api.post("/api/setoran/tukar-reward", {
        warga_id: parseInt(actualWargaId),
        reward_title: selectedRewardPkg.title,
        ewallet_type: selectedEwallet,
        nominal: selectedRewardPkg.nominal,
        poin_digunakan: cost,
        nomor_ewallet: phoneTrimmed,
        atas_nama: nameTrimmed,
        catatan: ewalletNotes.trim(),
      });
    } catch (err) {
      console.warn("API tukar-reward info:", err);
    }

    // Update local points state
    setPoints(newRemainingPts);
    if (userData) {
      setUserData((prev) =>
        prev
          ? { ...prev, total_poin: newRemainingPts, no_hp: phoneTrimmed }
          : prev,
      );
    }

    // Tambah riwayat penukaran baru
    const trxRandom = Math.floor(1000 + Math.random() * 9000);
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];
    const now = new Date();
    const dateFormatted = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    const newTx = {
      id: `TRX-${trxRandom}`,
      title: `${selectedEwallet === "DANA" ? "Saldo DANA " + selectedRewardPkg.nominal : selectedEwallet + " - " + selectedRewardPkg.title}`,
      subtitle: `a.n. ${nameTrimmed} (${phoneTrimmed})`,
      date: dateFormatted,
      points: cost,
      status: "Diproses",
    };

    const nextHistory = [newTx, ...tukarHistory];
    setTukarHistory(nextHistory);
    try {
      localStorage.setItem(
        "sipetasan_tukar_history",
        JSON.stringify(nextHistory),
      );
    } catch (e) {
      console.warn(e);
    }

    setIsRedeeming(false);
    setShowTukarModal(false);
    showToast(
      `🎉 Penukaran saldo ${selectedRewardPkg.nominal} ke ${selectedEwallet} (${phoneTrimmed}) berhasil diproses!`,
    );
    setSelectedRewardPkg(null);
    setSelectedEwallet(null);
    setModalStep("select-ewallet");
  };

  useEffect(() => {
    loadWargaData();
    loadSetoranData();
    loadJadwalData();
    loadCurrentSetoran(); // For QR & Status Validasi
    loadSetoranHistory(); // For Riwayat Pengambilan
  }, [wargaId]);

  const loadWargaData = async () => {
    try {
      const response = await api.get("/api/auth/me");
      if (response.data) {
        setUserData(response.data);
        const p = response.data.total_poin ?? 0;
        setPoints(Math.max(0, p));
      }
    } catch (err) {
      console.error("Load warga data error:", err);
      setUserData(null);
      setPoints((prev) => prev);
      setErrorMsg("Gagal memuat data warga. Silakan coba lagi.");
      setTimeout(() => setErrorMsg(""), 4000);
    }
  };

  // =========================================================
  // PROFIL & PENGATURAN API HANDLERS
  // =========================================================
  const loadProfileData = async () => {
    setProfileLoading(true);
    try {
      const res = await api.get("/api/warga/profile");
      if (res.data) {
        const d = res.data;
        // Alamat tersimpan berbentuk "Jl. ... No. 12, RT 03/RW 05 (patokan)".
        // Pisahkan lagi supaya RT/RW/patokan bisa diedit terpisah.
        const alamatTerurai = pecahAlamat(d.alamat_rumah || "");
        setProfileForm({
          nama: d.nama || "",
          no_hp: d.no_hp || "",
          alamat_rumah: alamatTerurai.alamat,
          rt: alamatTerurai.rt,
          rw: alamatTerurai.rw,
          patokan: alamatTerurai.patokan,
          kecamatan: d.kecamatan || "",
          kelurahan: d.kelurahan || "",
        });
        updateLocalUserData(d);
      }
    } catch (err) {
      console.error("Gagal memuat profil:", err);
      setProfileMsg({
        type: "error",
        text: err.response?.data?.detail || "Gagal memuat profil dari server.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const updateLocalUserData = (profileData) => {
    setUserData((prev) => ({
      ...prev,
      ...profileData,
      nama_lengkap: profileData.nama || prev?.nama_lengkap || prev?.nama,
    }));
    try {
      const stored = JSON.parse(sessionStorage.getItem("auth_user") || "{}");
      const updated = {
        ...stored,
        ...profileData,
        nama_lengkap: profileData.nama || stored?.nama_lengkap || stored?.nama,
      };
      sessionStorage.setItem("auth_user", JSON.stringify(updated));
      if (localStorage.getItem("auth_user")) {
        localStorage.setItem("auth_user", JSON.stringify(updated));
      }
      setDbUser(updated);
    } catch (e) {
      console.warn("Error updating session storage:", e);
    }
  };

  const loadKecamatanOptions = async () => {
    try {
      const res = await api.get("/api/wilayah/kecamatan");
      if (Array.isArray(res.data)) {
        setKecamatanOptions(res.data);
      }
    } catch (err) {
      console.warn("Gagal memuat data kecamatan:", err);
    }
  };

  const loadKelurahanOptions = async (kec) => {
    if (!kec) {
      setKelurahanOptions([]);
      return;
    }
    try {
      const res = await api.get("/api/wilayah/kelurahan", {
        params: { kecamatan: kec },
      });
      if (Array.isArray(res.data)) {
        setKelurahanOptions(res.data);
      }
    } catch (err) {
      console.warn("Gagal memuat data kelurahan:", err);
      setKelurahanOptions([]);
    }
  };

  useEffect(() => {
    if (activeMenu === "profil") {
      loadProfileData();
      loadKecamatanOptions();
    }
  }, [activeMenu]);

  useEffect(() => {
    if (profileForm.kecamatan) {
      loadKelurahanOptions(profileForm.kecamatan);
    } else {
      setKelurahanOptions([]);
    }
  }, [profileForm.kecamatan]);

  const handleSelectPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setProfileMsg({
        type: "error",
        text: "Format file harus JPEG, PNG, atau WEBP.",
      });
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setProfileMsg({
        type: "error",
        text: "Ukuran foto maksimal 2 MB.",
      });
      e.target.value = "";
      return;
    }

    setProfileMsg(null);
    setSelectedPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadPhoto = async () => {
    if (!selectedPhotoFile) return;

    setIsUploadingPhoto(true);
    setProfileMsg(null);

    const formData = new FormData();
    formData.append("file", selectedPhotoFile);

    try {
      const res = await api.post("/api/warga/profile/photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data && res.data.foto_profil) {
        updateLocalUserData({ foto_profil: res.data.foto_profil });
        setSelectedPhotoFile(null);
        setPhotoPreviewUrl(null);
        setProfileMsg({
          type: "success",
          text: res.data.message || "Foto profil berhasil diperbarui!",
        });
      }
    } catch (err) {
      console.error("Gagal unggah foto:", err);
      setProfileMsg({
        type: "error",
        text: err.response?.data?.detail || "Gagal mengunggah foto profil.",
      });
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus foto profil?")) return;

    setIsDeletingPhoto(true);
    setProfileMsg(null);

    try {
      const res = await api.delete("/api/warga/profile/photo");
      updateLocalUserData({ foto_profil: null });
      setSelectedPhotoFile(null);
      setPhotoPreviewUrl(null);
      setProfileMsg({
        type: "success",
        text: res.data.message || "Foto profil berhasil dihapus!",
      });
    } catch (err) {
      console.error("Gagal hapus foto:", err);
      setProfileMsg({
        type: "error",
        text: err.response?.data?.detail || "Gagal menghapus foto profil.",
      });
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!profileForm.nama.trim() || profileForm.nama.trim().length < 2) {
      setProfileMsg({
        type: "error",
        text: "Nama lengkap minimal 2 karakter.",
      });
      return;
    }

    const adaRt = Boolean(profileForm.rt);
    const adaRw = Boolean(profileForm.rw);
    if (adaRt !== adaRw) {
      setProfileMsg({
        type: "error",
        text: "RT dan RW harus diisi bersamaan, atau kosongkan keduanya.",
      });
      return;
    }

    const alamatLengkap = gabungAlamat(profileForm);
    if (alamatLengkap.length > MAKS_ALAMAT) {
      setProfileMsg({
        type: "error",
        text: `Alamat terlalu panjang (${alamatLengkap.length}/${MAKS_ALAMAT} karakter). Ringkas patokan atau nama jalannya.`,
      });
      return;
    }

    setIsSavingProfile(true);
    setProfileMsg(null);

    try {
      const res = await api.put("/api/warga/profile", {
        nama: profileForm.nama.trim(),
        no_hp: profileForm.no_hp.trim() || null,
        alamat_rumah: alamatLengkap || null,
        kecamatan: profileForm.kecamatan.trim() || null,
        kelurahan: profileForm.kelurahan.trim() || null,
      });

      if (res.data) {
        updateLocalUserData(res.data);
        setProfileMsg({
          type: "success",
          text: res.data.message || "Profil berhasil diperbarui!",
        });
      }
    } catch (err) {
      console.error("Gagal simpan profil:", err);
      setProfileMsg({
        type: "error",
        text: err.response?.data?.detail || "Gagal menyimpan perubahan profil.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const loadSetoranData = async () => {
    try {
      const storedUserId = sessionStorage.getItem("user_id");
      const actualWargaId = storedUserId || wargaId;
      const response = await api.get(`/api/setoran/?warga_id=${actualWargaId}`);
      if (response.data) {
        setTotalSetoran(response.data.length);
        const totalBerat = response.data.reduce(
          (sum, s) => sum + (parseFloat(s.perkiraan_berat_kg) || 0),
          0,
        );
        setTotalKg(parseFloat(totalBerat.toFixed(1)));
      }
    } catch (err) {
      console.error("Load setoran data error:", err);
      setTotalSetoran(0);
      setTotalKg(0);
      setErrorMsg("Gagal memuat data setoran. Silakan coba lagi.");
      setTimeout(() => setErrorMsg(""), 4000);
    }
  };

  const loadCurrentSetoran = async () => {
    try {
      const storedUserId = sessionStorage.getItem("user_id");
      const actualWargaId = storedUserId || wargaId;
      const response = await api.get(`/api/setoran/?warga_id=${actualWargaId}`);
      if (response.data && response.data.length > 0) {
        // Sort by id desc or waktu_setor desc to get the latest
        const sorted = response.data.sort((a, b) => b.id - a.id);
        // Find latest pending or processing, or just latest if all completed
        const active =
          sorted.find(
            (s) =>
              s.status === "Menunggu Penjemputan" ||
              s.status === "Sedang Diproses",
          ) || sorted[0];
        setCurrentSetoran(active);
      } else {
        setCurrentSetoran(null);
      }
    } catch (err) {
      console.error("Load current setoran error:", err);
      setCurrentSetoran(null);
      setErrorMsg("Gagal memuat status validasi. Silakan coba lagi.");
      setTimeout(() => setErrorMsg(""), 4000);
    }
  };

  const loadSetoranHistory = async () => {
    try {
      const storedUserId = sessionStorage.getItem("user_id");
      const actualWargaId = storedUserId || wargaId;
      const response = await api.get(`/api/setoran/?warga_id=${actualWargaId}`);
      if (response.data && Array.isArray(response.data)) {
        setSetoranHistory(response.data.sort((a, b) => b.id - a.id));
      } else {
        setSetoranHistory([]);
      }
    } catch (err) {
      console.error("Load setoran history error:", err);
      setSetoranHistory([]);
      setErrorMsg("Gagal memuat riwayat pengambilan. Silakan coba lagi.");
      setTimeout(() => setErrorMsg(""), 4000);
    }
  };

  // Polling for real-time status updates when on qr-status page
  useEffect(() => {
    if (activeMenu === "qr-status") {
      const interval = setInterval(() => {
        loadCurrentSetoran();
        loadWargaData(); // Also refresh points balance
      }, 5000); // Poll every 5 seconds
      setQrPollingInterval(interval);
      return () => {
        clearInterval(interval);
      };
    } else {
      if (qrPollingInterval) {
        clearInterval(qrPollingInterval);
        setQrPollingInterval(null);
      }
    }
  }, [activeMenu]);

  const loadJadwalData = async () => {
    try {
      const response = await api.get("/api/jadwal/");
      if (response.data) {
        const data = response.data;
        const days = [
          "Minggu",
          "Senin",
          "Selasa",
          "Rabu",
          "Kamis",
          "Jumat",
          "Sabtu",
        ];
        const todayName = days[new Date().getDay()];
        const formatted = data.map((j) => {
          const t = (j.tipe || "").toLowerCase();
          return {
            id: j.id,
            day: j.hari,
            isToday: j.hari === todayName,
            area: j.area,
            time:
              j.tipe === "Libur" ? "—" : `${j.waktu_mulai}–${j.waktu_selesai}`,
            officer: j.petugas,
            type: t.includes("besar")
              ? "Besar"
              : t.includes("libur")
                ? "Libur"
                : "Rutin",
            kecamatan: j.kecamatan,
            kelurahan: j.kelurahan,
          };
        });
        setScheduleItems(formatted);
      } else {
        setScheduleItems([]);
      }
    } catch (err) {
      console.error("Load jadwal data error:", err);
      setScheduleItems([]);
      setErrorMsg("Gagal memuat jadwal pengambilan. Silakan coba lagi.");
      setTimeout(() => setErrorMsg(""), 4000);
    }
  };

  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    if (!isDepositValid || selectedPlasticList.length === 0) return;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const storedUserId = sessionStorage.getItem("user_id");
      const actualWargaId = storedUserId || wargaId;

      let combinedJenis = selectedPlasticList
        .map((item) => `${item.code} (${item.weight}kg)`)
        .join(", ");

      if (combinedJenis.length > 200) {
        combinedJenis = `${selectedPlasticList.length} Jenis (${selectedPlasticList.map((i) => i.code).join(", ")})`.slice(0, 200);
      }

      const response = await api.post("/api/setoran/", {
        warga_id: parseInt(actualWargaId),
        jenis_sampah: combinedJenis,
        perkiraan_berat_kg: totalDepositWeight,
        metode_setor: "Diantar Langsung",
      });

      const addedPoints = totalDepositPoints;
      const addedKg = totalDepositWeight;
      const itemCount = selectedPlasticList.length;

      setPoints((prev) => prev); // Don't add points immediately anymore
      setTotalSetoran((prev) => prev + 1);
      setTotalKg((prev) => parseFloat((prev + addedKg).toFixed(1)));
      setDepositSuccessMsg(
        `Setoran berhasil dikirim! Menunggu validasi petugas untuk mendapatkan poin.`
      );
      setSelectedPlastics({});
      if (response.data) {
        setCurrentSetoran(response.data);
      }
      loadSetoranHistory();
      setTimeout(() => setDepositSuccessMsg(""), 5000);
    } catch (err) {
      console.error("Deposit submit error:", err);
      setErrorMsg(err.message || "Gagal setor sampah");
    } finally {
      setIsLoading(false);
    }
  };

  const pratinjauAlamatProfil = gabungAlamat(profileForm);

  return (
    <div className="warga-container">
      {/* Mobile Sticky Top Header Bar (YouTube Style) */}
      <header className="warga-mobile-top-bar">
        <div className="warga-mobile-left">
          <button
            type="button"
            className="warga-mobile-hamburger-btn"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Buka navigasi menu"
            title="Menu Navigasi"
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
            className="warga-mobile-brand"
            onClick={() => {
              setActiveMenu("dashboard");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <div className="warga-mobile-logo-icon sipetasan-logo-box">
              <img src={logoSipetasanImg} alt="Logo SI-Petasan" />
            </div>
            <div className="warga-mobile-brand-title">
              <span>SI-Petasan</span>
              <span className="brand-badge-country">SBY</span>
            </div>
          </div>
        </div>

        <div className="warga-mobile-right">
          <button
            type="button"
            className="warga-mobile-points-badge"
            onClick={() => setActiveMenu("tukar-reward")}
            title="Tukar Poin Reward"
          >
            <IconStar size={14} />
            <span className="warga-mobile-points-num">
              {points.toLocaleString("id-ID")} pts
            </span>
          </button>
          <div className="warga-mobile-avatar" title={displayWargaName}>
            {renderAvatar("mobile")}
          </div>
        </div>
      </header>

      {/* Backdrop for Left Slide-over Drawer */}
      <div
        className={`warga-drawer-backdrop ${mobileDrawerOpen ? "open" : ""}`}
        onClick={() => setMobileDrawerOpen(false)}
        aria-hidden={!mobileDrawerOpen}
      />

      {/* YouTube-style Slide-over Left Drawer Menu (Matching Foto 2) */}
      <aside
        className={`warga-mobile-drawer ${mobileDrawerOpen ? "open" : ""}`}
        aria-label="Sidebar Menu Mobile Warga"
      >
        {/* Drawer Top Header: Hamburger Close & Logo */}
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
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div
            className="brand-logo drawer-brand-logo"
            onClick={() => {
              setActiveMenu("dashboard");
              setMobileDrawerOpen(false);
            }}
            style={{ cursor: "pointer" }}
          >
            <div
              className="logo-icon sipetasan-logo-box"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
              }}
            >
              <img src={logoSipetasanImg} alt="Logo SI-Petasan" />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-title">SI-Petasan</span>
              <span className="brand-badge-country">SBY</span>
            </div>
          </div>
        </div>

        {/* Scrollable Drawer Content (Single unified menu list) */}
        <div className="drawer-content-scroll">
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
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={activeMenu === "dashboard" ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </span>
              <span className="drawer-label">Dashboard / Beranda</span>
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
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </span>
              <span className="drawer-label">Jadwal Pengambilan</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "setor" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("setor");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </span>
              <span className="drawer-label">Setor Sampah &amp; Poin</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "tukar-reward" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("tukar-reward");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 12 20 22 4 22 4 12" />
                  <rect x="2" y="7" width="20" height="5" />
                  <line x1="12" y1="22" x2="12" y2="7" />
                  <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                  <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                </svg>
              </span>
              <span className="drawer-label">Tukar Saldo E-Wallet</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "riwayat-pengambilan" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("riwayat-pengambilan");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </span>
              <span className="drawer-label">Histori Pengambilan</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "qr-status" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("qr-status");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              </span>
              <span className="drawer-label">QR Token &amp; Validasi</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "tracking" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("tracking");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                  <line x1="8" y1="2" x2="8" y2="18" />
                  <line x1="16" y1="6" x2="16" y2="22" />
                </svg>
              </span>
              <span className="drawer-label">Tracking TPS Terdekat</span>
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
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
              <span className="drawer-label">Live Chat Admin DLH</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "panduan" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("panduan");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </span>
              <span className="drawer-label">Panduan Pemilahan</span>
            </button>

            <button
              type="button"
              className={`drawer-item ${activeMenu === "profil" ? "active" : ""}`}
              onClick={() => {
                setActiveMenu("profil");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </span>
              <span className="drawer-label">Profil &amp; Pengaturan</span>
            </button>

            <button
              type="button"
              className="drawer-item"
              onClick={() => {
                setActiveMenu("tracking");
                setMobileDrawerOpen(false);
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <span className="drawer-label">Peta TPS Surabaya</span>
            </button>

            <button
              type="button"
              className="drawer-item"
              onClick={() => {
                setMobileDrawerOpen(false);
                window.location.hash = "#beranda";
              }}
            >
              <span className="drawer-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </span>
              <span className="drawer-label">Portal Publik SI-Petasan</span>
            </button>
          </nav>
        </div>

        {/* Pinned Bottom-Left Profile & Logout Footer */}
        <div className="warga-drawer-footer">
          <div className="warga-drawer-user-card">
            <div style={{ flexShrink: 0 }}>
              {renderAvatar("sm")}
            </div>
            <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  color: "#0f172a",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {displayWargaName}
              </div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "#64748b",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {displayWargaEmail}
              </div>
              <div
                style={{
                  fontSize: "0.78rem",
                  color: "#166534",
                  fontWeight: 700,
                  marginTop: "2px",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}><IconStar size={14} /> {points.toLocaleString("id-ID")} pts</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="drawer-item warga-drawer-logout-btn"
            onClick={() => {
              setMobileDrawerOpen(false);
              if (onLogout) onLogout();
            }}
          >
            <span className="drawer-icon" style={{ color: "#dc2626" }}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </span>
            <span
              className="drawer-label"
              style={{ fontWeight: 600, color: "#dc2626" }}
            >
              Keluar dari Akun
            </span>
          </button>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={`warga-sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}
      >
        <div>
          <div className="warga-logo-badge">
            <div className="warga-logo-left">
              <div className="warga-logo-icon sipetasan-logo-box" title="SI-PETASAN">
                <img src={logoSipetasanImg} alt="Logo SI-Petasan" />
              </div>
              {!isSidebarCollapsed && (
                <div className="warga-brand-info">
                  <div className="warga-brand-name">SI-PETASAN</div>
                  <div className="warga-brand-sub">
                    {displayKelurahanRaw
                      ? `KELURAHAN ${displayKelurahanRaw.toUpperCase()}`
                      : "KELURAHAN SUKAMAJU"}
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              className="warga-sidebar-toggle"
              onClick={toggleSidebar}
              title={
                isSidebarCollapsed ? "Buka Sidebar" : "Sembunyikan Sidebar"
              }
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
          <div className="warga-menu-section">
            {!isSidebarCollapsed && (
              <div className="warga-menu-label">MENU WARGA</div>
            )}
            <nav className="warga-nav-list">
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "dashboard" ? "active" : ""}`}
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
                className={`warga-nav-btn ${activeMenu === "jadwal" ? "active" : ""}`}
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
                  <rect x="1" y="3" width="15" height="13"></rect>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                  <circle cx="5.5" cy="18.5" r="2.5"></circle>
                  <circle cx="18.5" cy="18.5" r="2.5"></circle>
                </svg>
                {!isSidebarCollapsed && <span>Jadwal Pengambilan</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "setor" ? "active" : ""}`}
                onClick={() => setActiveMenu("setor")}
                title="Setor & Reward"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                {!isSidebarCollapsed && <span>Setor &amp; Reward</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "tukar-reward" ? "active" : ""}`}
                onClick={() => setActiveMenu("tukar-reward")}
                title="Tukar Reward"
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
                  <polyline points="20 12 20 22 4 22 4 12"></polyline>
                  <rect x="2" y="7" width="20" height="5"></rect>
                  <line x1="12" y1="22" x2="12" y2="7"></line>
                  <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                  <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
                </svg>
                {!isSidebarCollapsed && <span>Tukar Reward</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "riwayat-pengambilan" ? "active" : ""}`}
                onClick={() => setActiveMenu("riwayat-pengambilan")}
                title="Riwayat Pengambilan"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"></path>
                </svg>
                {!isSidebarCollapsed && <span>Riwayat Pengambilan</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "qr-status" ? "active" : ""}`}
                onClick={() => setActiveMenu("qr-status")}
                title="QR & Status Validasi"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
                  <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
                  <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
                  <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
                  <rect
                    x="7"
                    y="7"
                    width="3"
                    height="3"
                    fill="currentColor"
                  ></rect>
                  <rect
                    x="14"
                    y="7"
                    width="3"
                    height="3"
                    fill="currentColor"
                  ></rect>
                  <rect
                    x="7"
                    y="14"
                    width="3"
                    height="3"
                    fill="currentColor"
                  ></rect>
                  <rect
                    x="14"
                    y="14"
                    width="3"
                    height="3"
                    fill="currentColor"
                  ></rect>
                </svg>
                {!isSidebarCollapsed && <span>QR &amp; Status Validasi</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "panduan" ? "active" : ""}`}
                onClick={() => setActiveMenu("panduan")}
                title="Panduan Pemilahan"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
                </svg>
                {!isSidebarCollapsed && <span>Panduan Pemilahan</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "chat" ? "active" : ""}`}
                onClick={() => setActiveMenu("chat")}
                title="Chat Admin"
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
                {!isSidebarCollapsed && <span>Chat Admin</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "tracking" ? "active" : ""}`}
                onClick={() => setActiveMenu("tracking")}
                title="Tracking TPS"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
                  <line x1="8" y1="2" x2="8" y2="18"></line>
                  <line x1="16" y1="6" x2="16" y2="22"></line>
                </svg>
                {!isSidebarCollapsed && <span>Tracking TPS</span>}
              </button>
              <button
                type="button"
                className={`warga-nav-btn ${activeMenu === "profil" ? "active" : ""}`}
                onClick={() => setActiveMenu("profil")}
                title="Profil & Pengaturan"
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
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                {!isSidebarCollapsed && <span>Profil &amp; Pengaturan</span>}
              </button>
            </nav>
          </div>
        </div>
        <div className="warga-sidebar-footer">
          <div
            className="warga-profile-pill"
            title={`${displayWargaName} (${displayWargaEmail})`}
          >
            <div style={{ flexShrink: 0 }}>
              {renderAvatar("sm")}
            </div>
            {!isSidebarCollapsed && (
              <div className="warga-profile-info">
                <div className="warga-profile-name">{displayWargaName}</div>
                <div
                  className="warga-profile-sub"
                  style={{ fontSize: "0.75rem", opacity: 0.8 }}
                >
                  {displayWargaEmail}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="warga-logout-link"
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
              strokeLinecap="round"
              strokeLinejoin="round"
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
      <main className="warga-main-content">
        <header className="warga-top-header">
          <div>
            <h2 className="warga-page-title">
              {activeMenu === "dashboard" && "Dashboard"}
              {activeMenu === "jadwal" && "Jadwal Pengambilan"}
              {activeMenu === "setor" && "Setor & Reward"}
              {activeMenu === "tukar-reward" && "Tukar Reward"}
              {activeMenu === "riwayat-pengambilan" &&
                "Riwayat Pengambilan Sampah"}
              {activeMenu === "qr-status" && "QR & Status Validasi"}
              {activeMenu === "panduan" && "Panduan Pemilahan"}
              {activeMenu === "chat" && "Chat Admin"}
              {activeMenu === "tracking" && "Tracking TPS"}
              {activeMenu === "profil" && "Profil & Pengaturan"}
            </h2>
            <div className="warga-page-date">{getFormattedDate()}</div>
          </div>
          <div className="warga-header-points">
            <div className="warga-points-meta">
              <span className="warga-points-label">Total Poin Kamu</span>
              <span className="warga-points-val">
                {points.toLocaleString("id-ID")} pts
              </span>
            </div>
            {renderAvatar("lg")}
          </div>
        </header>
        {depositSuccessMsg && (
          <div className="warga-toast-success">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}><IconCheck size={18} strokeWidth={2.5} /> {depositSuccessMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div
            style={{
              padding: "12px 16px",
              background: "#fee2e2",
              color: "#b91c1c",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            {errorMsg}
          </div>
        )}
        {activeMenu === "dashboard" && (
          <div className="warga-content-body">
            <div className="warga-alert-banner green">
              <div className="warga-alert-icon"><IconTruck size={24} /></div>
              <div>
                <strong className="warga-alert-title">
                  Pengambilan sampah hari ini!
                </strong>
                <p className="warga-alert-desc">
                  RT 01-03 Jl. Mawar &bull; 06:00–08:00 &bull; Petugas: Hendra
                </p>
              </div>
            </div>
            <div className="warga-stats-grid">
              <div className="warga-stat-card">
                <div className="warga-stat-top">
                  <span className="warga-stat-icon"><IconStar size={22} /></span>
                  <span className="warga-stat-badge">SAYA</span>
                </div>
                <div className="warga-stat-value-row">
                  <span className="warga-stat-number">
                    {points.toLocaleString("id-ID")}
                  </span>
                  <span className="warga-stat-unit">pts</span>
                </div>
                <span className="warga-stat-label">Poin Saya</span>
              </div>
              <div className="warga-stat-card">
                <div className="warga-stat-top">
                  <span className="warga-stat-icon"><IconRecycle size={22} /></span>
                  <span className="warga-stat-badge">SAYA</span>
                </div>
                <div className="warga-stat-value-row">
                  <span className="warga-stat-number">{totalSetoran}</span>
                  <span className="warga-stat-unit">kali</span>
                </div>
                <span className="warga-stat-label">Total Setoran</span>
              </div>
              <div className="warga-stat-card">
                <div className="warga-stat-top">
                  <span className="warga-stat-icon"><IconTrash size={22} /></span>
                  <span className="warga-stat-badge">SAYA</span>
                </div>
                <div className="warga-stat-value-row">
                  <span className="warga-stat-number">{totalKg}</span>
                  <span className="warga-stat-unit">kg</span>
                </div>
                <span className="warga-stat-label">Sampah Disetor</span>
              </div>
            </div>
            <div className="warga-two-col-grid">
              <div className="warga-panel-card">
                <h3 className="warga-card-title">
                  TPS Aktif di Kecamatan {displayKecamatanRaw || "Anda"}
                </h3>
                <div className="warga-tps-progress-list">
                  {kelurahanTpsList.slice(0, 3).map((tps) => {
                    const colorClass = tps.capacity == null
                      ? "gray"
                      : tps.statusColor;
                    return (
                      <div
                        key={tps.id}
                        className="warga-tps-item"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setSelectedTpsId(tps.id);
                          setActiveMenu("tracking");
                        }}
                        title="Klik untuk melihat di peta"
                      >
                        <div className="warga-tps-item-head">
                          <div className="warga-tps-name-row">
                            <span className={`warga-dot ${colorClass}`}></span>
                            <span className="warga-tps-name">{tps.nama}</span>
                          </div>
                          <span className={`warga-tps-pct ${colorClass}`}>
                            {tps.capacity == null ? "Belum tersedia" : `${tps.capacity}%`}
                          </span>
                        </div>
                        <div className="warga-bar-track">
                          <div
                            className={`warga-bar-fill ${colorClass}`}
                            style={{ width: `${tps.capacity ?? 0}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="warga-inline-link-btn"
                  onClick={() => setActiveMenu("tracking")}
                >
                  Lihat peta TPS &rarr;
                </button>
              </div>
              <div className="warga-panel-card">
                <h3 className="warga-card-title">Jadwal Minggu Ini</h3>
                <div className="warga-schedule-brief-list">
                  {scheduleItems.slice(0, 5).map((item, i) => (
                    <div key={i} className="warga-brief-item">
                      <div>
                        <div className="warga-brief-day">{item.day}</div>
                        <div className="warga-brief-sub">{item.area}</div>
                      </div>
                      <span
                        className={`warga-tag ${item.type === "Besar" ? "blue" : item.type === "Libur" ? "gray" : "green"}`}
                      >
                        {item.type}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="warga-inline-link-btn"
                  onClick={() => setActiveMenu("jadwal")}
                >
                  Lihat semua jadwal &rarr;
                </button>
              </div>
            </div>
            <button
              type="button"
              className="warga-big-action-btn"
              onClick={() => setActiveMenu("setor")}
            >
              <span>⭐ Setor Sampah &amp; Dapatkan Reward Sekarang</span>
              <span>&rarr;</span>
            </button>
          </div>
        )}
        {activeMenu === "jadwal" && (
          <div className="warga-content-body">
            <div className="warga-alert-banner soft">
              <div className="warga-alert-icon"><IconLightbulb size={20} /></div>
              <span>
                Siapkan sampah terpilah sebelum jam pengambilan agar petugas
                dapat langsung mengambilnya.
              </span>
            </div>
            <div className="warga-panel-card">
              <h3 className="warga-card-title" style={{ marginBottom: "6px" }}>
                Jadwal Pengambilan Sampah
                {displayKecamatanRaw || displayKelurahanRaw ? (
                  <span style={{ fontWeight: 500, color: "#64748b", fontSize: "0.95rem" }}>
                    {" "}— Kecamatan {displayKecamatanRaw || "—"}, Kelurahan {displayKelurahanRaw || "—"}
                  </span>
                ) : null}
              </h3>
              <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "18px" }}>
                Menampilkan jadwal resmi pengangkutan sampah yang berlaku di wilayah domisili Anda.
              </p>
              <div className="warga-table-container">
                <table className="warga-data-table">
                  <thead>
                    <tr>
                      <th>HARI</th>
                      <th>AREA / ZONA</th>
                      <th>WAKTU</th>
                      <th>PETUGAS</th>
                      <th>KECAMATAN</th>
                      <th>KELURAHAN</th>
                      <th>TIPE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduleItems.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: "center", padding: "30px", color: "#94a3b8" }}>
                          Belum ada jadwal pengambilan sampah untuk wilayah kecamatan & kelurahan ini.
                        </td>
                      </tr>
                    ) : (
                      scheduleItems.map((item, idx) => (
                        <tr
                          key={item.id || idx}
                          className={item.isToday ? "row-highlight-today" : ""}
                        >
                          <td className="col-day">
                            <strong>{item.day}</strong>
                            {item.isToday && (
                              <span className="warga-pill-today">HARI INI</span>
                            )}
                          </td>
                          <td>{item.area || "—"}</td>
                          <td
                            style={{
                              fontFamily: "monospace",
                              fontSize: "0.85rem",
                            }}
                          >
                            {item.time}
                          </td>
                          <td>{item.officer || "—"}</td>
                          <td>{item.kecamatan || displayKecamatanRaw || "—"}</td>
                          <td>{item.kelurahan || displayKelurahanRaw || "—"}</td>
                          <td>
                            <span
                              className={`warga-tag ${item.type === "Besar" ? "blue" : item.type === "Libur" ? "gray" : "green"}`}
                            >
                              {item.type}
                            </span>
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
        {activeMenu === "setor" && (
          <div className="warga-content-body">
            <div className="warga-panel-card">
              <div className="warga-setor-header">
                <div>
                  <h3 className="warga-card-title" style={{ marginBottom: "4px" }}>
                    Pilih Jenis Sampah Plastik yang Disetor
                  </h3>
                  <p style={{ fontSize: "0.86rem", color: "#64748b" }}>
                    Bisa memilih <strong>lebih dari 1 jenis plastik</strong> sekaligus. Centang jenis plastik dan isi estimasi beratnya untuk menghitung reward poin.
                  </p>
                </div>
                {selectedPlasticList.length > 0 && (
                  <div className="warga-setor-header-actions">
                    <span className="warga-selected-badge">
                      <IconCheck size={14} strokeWidth={2.5} />
                      {selectedPlasticList.length} Jenis Dipilih
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPlastics({})}
                      className="warga-reset-btn"
                    >
                      Reset Pilihan
                    </button>
                  </div>
                )}
              </div>

              {/* Grid kartu jenis plastik (Multi-select) */}
              <div className="warga-plastic-grid">
                {PLASTIC_TYPES.map((plastic) => {
                  const isSelected = selectedPlastics[plastic.id] !== undefined;
                  const currentWeight = selectedPlastics[plastic.id] || "";
                  const numWeight = parseFloat(currentWeight) || 0;
                  const itemPoints = Math.round(numWeight * plastic.rate);

                  return (
                    <div
                      key={plastic.id}
                      className={`warga-plastic-card ${isSelected ? "selected" : ""}`}
                      onClick={() => handleTogglePlastic(plastic.id)}
                    >
                      <div className="warga-plastic-top-row">
                        <div className="warga-plastic-left">
                          <span
                            className="warga-resin-badge"
                            style={{ backgroundColor: plastic.color }}
                          >
                            {plastic.code}
                          </span>
                          <div>
                            <strong className="warga-plastic-name">
                              {plastic.name}
                            </strong>
                            <p className="warga-plastic-sub">{plastic.sub}</p>
                            <span className="warga-plastic-rate">
                              {plastic.rate} poin / kg
                            </span>
                          </div>
                        </div>

                        {/* Multi-select Checkbox Box */}
                        <div
                          className={`warga-checkbox-box ${isSelected ? "checked" : ""}`}
                          aria-label={isSelected ? "Terpilih" : "Belum dipilih"}
                        >
                          {isSelected && <IconCheck size={14} strokeWidth={2.5} color="#ffffff" />}
                        </div>
                      </div>

                      {/* Kontrol berat inline saat kartu dipilih */}
                      {isSelected && (
                        <div
                          className="warga-plastic-card-controls"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="warga-card-input-group">
                            <span className="warga-card-input-label">Berat:</span>
                            <div className="warga-card-stepper">
                              <button
                                type="button"
                                className="warga-card-step-btn"
                                onClick={() => handleAdjustPlasticWeight(plastic.id, -0.5)}
                                title="Kurangi 0.5 kg"
                                disabled={numWeight <= 0.1}
                              >
                                <IconMinus size={13} strokeWidth={2.5} />
                              </button>
                              <input
                                type="number"
                                step="0.1"
                                min="0.1"
                                placeholder="0.0"
                                className="warga-card-stepper-input"
                                value={currentWeight}
                                onChange={(e) => handlePlasticWeightChange(plastic.id, e.target.value)}
                              />
                              <span className="warga-card-unit">kg</span>
                              <button
                                type="button"
                                className="warga-card-step-btn"
                                onClick={() => handleAdjustPlasticWeight(plastic.id, 0.5)}
                                title="Tambah 0.5 kg"
                              >
                                <IconPlus size={13} strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                          <div className="warga-card-points-badge">
                            +{itemPoints} pts
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Rincian Setoran & Submit Form jika ada plastik yang dipilih */}
              {selectedPlasticList.length > 0 ? (
                <form onSubmit={handleDepositSubmit} className="warga-deposit-summary-card">
                  <div className="warga-summary-card-header">
                    <div className="warga-summary-card-title">
                      <IconRecycle size={18} strokeWidth={2} />
                      <span>Rincian Setoran ({selectedPlasticList.length} Jenis Sampah Plastik)</span>
                    </div>
                    <span className="warga-summary-method-pill">
                      <IconTruck size={14} strokeWidth={2} /> Diantar Langsung
                    </span>
                  </div>

                  {/* Tabel Rincian per Jenis Plastik */}
                  <div className="warga-selected-items-table">
                    <div className="warga-selected-table-head">
                      <span>Jenis Plastik</span>
                      <span style={{ textAlign: "center" }}>Tarif</span>
                      <span style={{ textAlign: "center" }}>Berat (kg)</span>
                      <span style={{ textAlign: "right" }}>Estimasi Poin</span>
                      <span style={{ textAlign: "center" }}>Hapus</span>
                    </div>
                    {selectedPlasticList.map((item) => (
                      <div key={item.id} className="warga-selected-table-row">
                        <div className="warga-table-plastic-info">
                          <span
                            className="warga-resin-badge-sm"
                            style={{ backgroundColor: item.color }}
                          >
                            {item.code}
                          </span>
                          <div>
                            <strong>{item.name}</strong>
                            <small>{item.sub}</small>
                          </div>
                        </div>
                        <div className="warga-table-rate" style={{ textAlign: "center" }}>
                          {item.rate} pts / kg
                        </div>
                        <div className="warga-table-weight-cell">
                          <div className="warga-table-stepper">
                            <button
                              type="button"
                              className="warga-table-step-btn"
                              onClick={() => handleAdjustPlasticWeight(item.id, -0.5)}
                              disabled={item.weight <= 0.1}
                            >
                              <IconMinus size={12} strokeWidth={2.5} />
                            </button>
                            <input
                              type="number"
                              step="0.1"
                              min="0.1"
                              className="warga-table-weight-input"
                              value={item.weightStr}
                              onChange={(e) => handlePlasticWeightChange(item.id, e.target.value)}
                            />
                            <span className="warga-table-unit">kg</span>
                            <button
                              type="button"
                              className="warga-table-step-btn"
                              onClick={() => handleAdjustPlasticWeight(item.id, 0.5)}
                            >
                              <IconPlus size={12} strokeWidth={2.5} />
                            </button>
                          </div>
                        </div>
                        <div className="warga-table-points" style={{ textAlign: "right" }}>
                          +{item.points} pts
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <button
                            type="button"
                            className="warga-table-remove-btn"
                            onClick={() => handleTogglePlastic(item.id)}
                            title={`Hapus ${item.name}`}
                          >
                            <IconTrash size={15} strokeWidth={2} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total Stat & Tombol Submit */}
                  <div className="warga-summary-footer">
                    <div className="warga-summary-totals">
                      <div className="warga-total-stat">
                        <span className="stat-label">Total Jenis</span>
                        <span className="stat-val">{selectedPlasticList.length} Jenis</span>
                      </div>
                      <div className="warga-total-divider"></div>
                      <div className="warga-total-stat">
                        <span className="stat-label">Total Berat</span>
                        <span className="stat-val">{totalDepositWeight} kg</span>
                      </div>
                      <div className="warga-total-divider"></div>
                      <div className="warga-total-stat highlighted">
                        <span className="stat-label">Total Reward</span>
                        <span className="stat-val green">+{totalDepositPoints} pts</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="warga-submit-multi-deposit-btn"
                      disabled={!isDepositValid || isLoading}
                    >
                      {isLoading ? (
                        "Memproses..."
                      ) : (
                        <>
                          Kirim Setoran Sampah ({selectedPlasticList.length} Jenis • {totalDepositWeight} kg) &rarr;
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="warga-empty-selection-card">
                  <div className="warga-empty-selection-icon">
                    <IconInfo size={22} strokeWidth={2} />
                  </div>
                  <div>
                    <h4 style={{ margin: "0 0 4px 0", fontSize: "0.95rem", color: "#1e293b", fontWeight: 700 }}>
                      Belum Ada Sampah Plastik yang Dipilih
                    </h4>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "#64748b" }}>
                      Silakan klik satu atau lebih kartu jenis plastik di atas untuk memilih dan memasukkan estimasi berat yang ingin disetor.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: TUKAR REWARD (Pilihan E-Wallet & Riwayat Penukaran)   */}
        {/* Sesuai dengan Desain Figma                                */}
        {/* ========================================================= */}
        {activeMenu === "tukar-reward" && (
          <div className="warga-content-body">
            {/* HERO CARD: SALDO REWARD TERSEDIA */}
            <div className="warga-reward-hero">
              <div className="warga-reward-hero-left">
                <div className="warga-reward-hero-tag">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 12 20 22 4 22 4 12"></polyline>
                    <rect x="2" y="7" width="20" height="5"></rect>
                    <line x1="12" y1="22" x2="12" y2="7"></line>
                    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
                  </svg>
                  <span>SALDO REWARD TERSEDIA</span>
                </div>
                <div className="warga-reward-hero-pts">
                  <span>{points.toLocaleString("id-ID")}</span>
                  <span className="unit">poin</span>
                </div>
                <p className="warga-reward-hero-sub">
                  Tukarkan poin menjadi saldo e-wallet pilihanmu.
                </p>
              </div>

              <div className="warga-reward-hero-badge">
                <div className="warga-reward-star-box">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                </div>
                <div>
                  <div className="warga-reward-badge-label">Keanggotaan</div>
                  <div className="warga-reward-badge-val">
                    Warga Hijau &bull; Level 2
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION HEADER: PILIHAN E-WALLET */}
            <div className="warga-reward-section-header">
              <div>
                <h3 className="warga-reward-section-title">Pilihan E-Wallet</h3>
                <p className="warga-reward-section-sub">
                  Saldo dikirim ke nomor e-wallet yang terdaftar pada akunmu.
                </p>
              </div>
              <div className="warga-reward-filter-badge">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                  <line x1="2" y1="10" x2="22" y2="10"></line>
                </svg>
                <span>Khusus saldo e-wallet</span>
              </div>
            </div>

            {/* GRID OF 4 E-WALLET PACKAGES */}
            <div className="warga-reward-grid">
              {E_WALLET_PACKAGES.map((pkg) => {
                const isAffordable = points >= pkg.points;
                return (
                  <div key={pkg.id} className="warga-reward-card">
                    <div>
                      <div className="warga-reward-card-top">
                        <div
                          className="warga-reward-icon-box"
                          style={{
                            background: pkg.bgColor,
                            border: `1px solid ${pkg.borderColor}`,
                            color: pkg.themeColor,
                          }}
                        >
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              x="3"
                              y="6"
                              width="18"
                              height="12"
                              rx="2"
                            ></rect>
                            <path d="M16 10h5v4h-5a2 2 0 0 1 0-4z"></path>
                          </svg>
                        </div>
                        <span className="warga-reward-stock-badge">
                          {pkg.stock} tersedia
                        </span>
                      </div>

                      <div
                        className="warga-reward-tag"
                        style={{ color: pkg.tagColor }}
                      >
                        E-WALLET
                      </div>
                      <h4 className="warga-reward-title">{pkg.title}</h4>
                      <p className="warga-reward-desc">{pkg.desc}</p>
                    </div>

                    <div className="warga-reward-card-bottom">
                      <div className="warga-reward-cost-wrap">
                        <span className="warga-reward-cost">
                          {pkg.points.toLocaleString("id-ID")}
                        </span>
                        <span className="warga-reward-cost-unit">poin</span>
                      </div>

                      <button
                        type="button"
                        className="warga-reward-btn"
                        disabled={!isAffordable}
                        onClick={() => handleOpenTukarModal(pkg)}
                      >
                        {isAffordable ? "Tukar" : "Poin kurang"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RIWAYAT PENUKARAN */}
            <div className="warga-reward-history-card">
              <div className="warga-reward-history-header">
                <div>
                  <h4 className="warga-reward-history-title">
                    Riwayat Penukaran
                  </h4>
                  <p className="warga-reward-history-sub">
                    Pantau status hadiah yang pernah kamu tukarkan.
                  </p>
                </div>
                <span className="warga-reward-history-count">
                  {tukarHistory.length} transaksi
                </span>
              </div>

              <div className="warga-reward-history-list">
                {tukarHistory.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="warga-reward-history-item"
                  >
                    <div className="warga-reward-history-left">
                      <div className="warga-reward-history-icon">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 12 20 22 4 22 4 12"></polyline>
                          <rect x="2" y="7" width="20" height="5"></rect>
                          <line x1="12" y1="22" x2="12" y2="7"></line>
                          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
                        </svg>
                      </div>
                      <div>
                        <h5 className="warga-reward-history-name">
                          {item.title}
                        </h5>
                        <p className="warga-reward-history-date">
                          {item.id} &bull;{" "}
                          {item.subtitle ? `${item.subtitle} \u2022 ` : ""}
                          {item.date}
                        </p>
                      </div>
                    </div>

                    <div className="warga-reward-history-right">
                      <span className="warga-reward-history-pts">
                        -{item.points} poin
                      </span>
                      <span
                        className={`warga-reward-status-badge ${
                          item.status.toLowerCase().includes("proses")
                            ? "diproses"
                            : "selesai"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: RIWAYAT PENGAMBILAN SAMPAH */}
        {/* ========================================================= */}
        {activeMenu === "riwayat-pengambilan" && (
          <div className="warga-content-body">
            <h3 className="warga-section-title">Riwayat Pengambilan Sampah</h3>
            <p className="warga-section-subtitle">
              Daftar setoran dan pengambilan sampah yang telah dilakukan
            </p>

            {setoranHistory.length === 0 ? (
              <div className="warga-empty-state" style={{ marginTop: "40px" }}>
                <div className="warga-empty-icon" style={{ color: "#94a3b8" }}>
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
                  </svg>
                </div>
                <p style={{ color: "#94a3b8", marginTop: "16px" }}>
                  Belum ada riwayat setoran/pengambilan
                </p>
              </div>
            ) : (
              <div className="warga-reward-history-list">
                {setoranHistory.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="warga-reward-history-item"
                  >
                    <div className="warga-reward-history-left">
                      <div
                        className="warga-reward-history-icon"
                        style={{
                          background:
                            item.status === "Sudah Divalidasi"
                              ? "#d1fae5"
                              : "#fef3c7",
                          color:
                            item.status === "Sudah Divalidasi"
                              ? "#059669"
                              : "#d97706",
                        }}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
                        </svg>
                      </div>
                      <div>
                        <h5 className="warga-reward-history-name">
                          {item.jenis_sampah_terverifikasi || item.jenis_sampah}{" "}
                          (
                          {item.berat_aktual_kg
                            ? `${item.berat_aktual_kg} kg`
                            : `${item.perkiraan_berat_kg || 0} kg est.`}
                          )
                        </h5>
                        <p className="warga-reward-history-date">
                          Kode: {item.qr_code} &bull; Metode:{" "}
                          {item.metode_setor}
                        </p>
                        <p
                          style={{
                            fontSize: "0.75rem",
                            color: "#64748b",
                            marginTop: "4px",
                          }}
                        >
                          Kondisi:{" "}
                          {item.kondisi_sampah || "Menunggu pemeriksaan"}{" "}
                          {item.poin_diperoleh
                            ? `• +${item.poin_diperoleh} pts`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="warga-reward-history-right">
                      <span
                        className={`warga-reward-status-badge ${item.status === "Sudah Divalidasi" ? "selesai" : "diproses"}`}
                      >
                        {item.status}
                      </span>
                      <span
                        className="warga-reward-history-date"
                        style={{
                          fontSize: "0.75rem",
                          marginTop: "4px",
                          display: "block",
                        }}
                      >
                        {item.waktu_setor
                          ? new Date(item.waktu_setor).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "-"}
                      </span>
                      {item.foto_bukti_url && (
                        <button
                          onClick={() => {
                              console.log("URL FOTO ASLI:", item.foto_bukti_url);
                                console.log("URL FOTO HASIL:", resolveFotoUrl(item.foto_bukti_url));

                                setSelectedScanFoto(resolveFotoUrl(item.foto_bukti_url));
                            setShowScanFotoModal(true);
                          }}
                          style={{
                            marginTop: "8px",
                            padding: "4px 12px",
                            fontSize: "0.7rem",
                            background: "#e0f2fe",
                            color: "#0284c7",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                        >
                          Lihat Foto
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showScanFotoModal && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.7)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 9999,
                }}
                onClick={() => setShowScanFotoModal(false)}
              >
                <div
                  style={{
                    maxWidth: "500px",
                    width: "90%",
                    background: "#fff",
                    borderRadius: "12px",
                    overflow: "hidden",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      padding: "16px 24px",
                      borderBottom: "1px solid #e2e8f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <h4 style={{ margin: 0 }}>Foto Bukti Pengambilan</h4>
                    <button
                      onClick={() => setShowScanFotoModal(false)}
                      style={{
                        background: "none",
                        border: "none",
                        fontSize: "1.5rem",
                        cursor: "pointer",
                        color: "#64748b",
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <div style={{ padding: "24px" }}>
                    {selectedScanFoto && (
                      <img
                        src={selectedScanFoto}
                        alt="Foto Bukti"
                        style={{
                          width: "100%",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                        }}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextElementSibling.style.display = "block";
                        }}
                      />
                    )}
                    <div
                      style={{
                        display: "none",
                        background: "#f1f5f9",
                        padding: "32px",
                        borderRadius: "8px",
                        textAlign: "center",
                        color: "#64748b",
                      }}
                    >
                      <p>Gagal memuat foto</p>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "16px 24px",
                      borderTop: "1px solid #e2e8f0",
                      textAlign: "center",
                    }}
                  >
                    <button
                      onClick={() => setShowScanFotoModal(false)}
                      style={{
                        padding: "8px 24px",
                        background: "#0f172a",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* ========================================================= */}
        {/* TAB: QR & STATUS VALIDASI - Permanent QR + Dynamic Right Panel */}
        {/* ========================================================= */}
        {activeMenu === "qr-status" && (
          <div className="warga-content-body">
            {/* Main Grid: Left = Permanent QR, Right = Dynamic Status */}
            <div className="warga-qr-grid">
              {/* Left Column: Permanent QR Code (Always Visible) */}
              <div className="warga-qr-card">
                <div className="warga-qr-badge">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
                    <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
                    <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
                    <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
                    <rect x="7" y="7" width="3" height="3" fill="currentColor"></rect>
                    <rect x="14" y="7" width="3" height="3" fill="currentColor"></rect>
                    <rect x="7" y="14" width="3" height="3" fill="currentColor"></rect>
                    <rect x="14" y="14" width="3" height="3" fill="currentColor"></rect>
                  </svg>
                </div>
                <h3 className="warga-qr-title">QR Kode Permanen Warga</h3>
                <p className="warga-qr-subtitle">
                  Tempel QR ini di tempat sampah/pagar rumah. Petugas scan untuk verifikasi penjemputan.
                </p>

                {/* Permanent QR Code */}
                <div className="warga-qr-image-wrapper">
                  {permanentQrText ? (
                    <RealQRCode
                      text={permanentQrText}
                      size={210}
                      color="#166534"
                      onGenerated={setPermanentQrDataUrl}
                    />
                  ) : (
                    <div style={{
                      width: 210, height: 210,
                      display: "flex", flexDirection: "column",
                      alignItems: "center", justifyContent: "center",
                      background: "#fef2f2", border: "2px dashed #fecaca",
                      borderRadius: "12px", color: "#b91c1c",
                      padding: "20px", textAlign: "center"
                    }}>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{marginBottom:"12px"}}>
                        <rect x="3" y="3" width="7" height="7" strokeDasharray="4"/>
                        <rect x="14" y="3" width="7" height="7" strokeDasharray="4"/>
                        <rect x="3" y="14" width="7" height="7" strokeDasharray="4"/>
                        <rect x="14" y="14" width="7" height="7" strokeDasharray="4"/>
                      </svg>
                      <p style={{fontWeight:600,margin:"0 0 8px"}}>QR Belum Tersedia</p>
                      <p style={{fontSize:"0.8rem",margin:0}}>Data QR token belum digenerate</p>
                    </div>
                  )}
                </div>

                {/* Live Scanner indicator */}
                {permanentQrText && (
                  <div className="warga-qr-scannable-pill">
                    <span className="qr-scannable-dot"></span>
                    <span>QR Permanen &bull; Siap di-scan Kamera HP</span>
                  </div>
                )}



                <p className="warga-qr-address-sub">
                  {userData?.kelurahan || "Sukamaju"} &bull; RT 03
                  &bull; {userData?.alamat_rumah || "Jl. Mawar"}
                </p>

                {/* Action Buttons for Permanent QR */}
                <div className="warga-qr-btn-group">
                  <button
                    type="button"
                    className="warga-qr-util-btn"
                    onClick={() => permanentQrText && handleCopyPermanentQrText()}
                    title="Salin isi data teks QR permanen"
                    disabled={!permanentQrText}
                    style={{opacity: permanentQrText ? 1 : 0.5, cursor: permanentQrText ? "pointer" : "not-allowed"}}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                    <span>{copyPermanentFeedback ? "Tersalin!" : "Salin Teks"}</span>
                  </button>

                  <button
                    type="button"
                    className="warga-qr-util-btn"
                    onClick={() => permanentQrText && setShowPermanentQrPreviewModal(true)}
                    title="Lihat teks yang terkandung dalam QR permanen"
                    disabled={!permanentQrText}
                    style={{opacity: permanentQrText ? 1 : 0.5, cursor: permanentQrText ? "pointer" : "not-allowed"}}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <span>Isi QR</span>
                  </button>

                  <button
                    type="button"
                    className="warga-qr-util-btn download"
                    onClick={() => permanentQrText && handleDownloadPermanentQr()}
                    title="Download gambar QR Code Permanen"
                    disabled={!permanentQrText || !permanentQrDataUrl}
                    style={{opacity: (permanentQrText && permanentQrDataUrl) ? 1 : 0.5, cursor: (permanentQrText && permanentQrDataUrl) ? "pointer" : "not-allowed"}}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    <span>Unduh</span>
                  </button>
                </div>

                {/* Legacy QR info (small) */}
                {legacyQrText && (
                  <div style={{marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #e2e8f0"}}>
                    <p style={{fontSize: "0.75rem", color: "#94a3b8", margin: "0 0 4px"}}>Kode QR Setoran Spesifik (Legacy)</p>
                    <div className="warga-qr-code-pill" style={{fontSize: "0.7rem"}}>
                      {legacyQrText}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Dynamic Content Based on Setoran State */}
              <div className="warga-qr-right-col">
                {!currentSetoran ? (
                  <div className="warga-panel-card warga-empty-setoran-card" style={{ textAlign: "center", padding: "40px 24px" }}>
                    <div style={{fontSize: "48px", marginBottom: "16px"}}>&#x1F4E6;</div>
                    <h3 className="warga-card-title" style={{color: "#334155", marginBottom: "8px"}}>Anda Belum Setor Sampah</h3>
                    <p style={{ color: "#64748b", margin: "0 0 24px 0", fontSize: "0.95rem", lineHeight: 1.5 }}>
                      Belum ada jadwal penjemputan aktif. Buat setoran baru agar petugas bisa menjemput sampah di rumah Anda.
                    </p>
                    <button
                      type="button"
                      className="warga-submit-deposit-btn"
                      onClick={() => setActiveMenu("setor")}
                      style={{width: "100%", padding: "14px", fontSize: "1rem"}}
                    >
                      Setor Sampah Sekarang &rarr;
                    </button>
                  </div>
                ) : isSetoranCompleted(currentSetoran) ? (
                  <>
                    <div className="warga-panel-card warga-completed-card" style={{ textAlign: "center", padding: "28px 24px" }}>
                      <div style={{fontSize: "40px", marginBottom: "12px"}}>&#x2705;</div>
                      <h3 className="warga-card-title" style={{color: "#059669", marginBottom: "8px"}}>Sampah Anda Sudah Diverifikasi Petugas</h3>
                      <p style={{ color: "#047857", margin: "0 0 4px 0", fontWeight: 600, fontSize: "1rem" }}>
                        {currentSetoran.berat_aktual_kg ? `${currentSetoran.berat_aktual_kg} kg` : "Berat tercatat"} &bull; {currentSetoran.kondisi_sampah || "Sesuai"}
                      </p>
                      <p style={{ color: "#047857", margin: "0 0 8px 0", fontSize: "0.9rem" }}>
                        {currentSetoran.waktu_validasi ? `Diverifikasi: ${new Date(currentSetoran.waktu_validasi).toLocaleString("id-ID")}` : "Status: Selesai"}
                      </p>
                      <p style={{ color: "#059669", fontWeight: 700, fontSize: "1.1rem", margin: "0" }}>
                        +{currentSetoran.poin_diperoleh || 0} Poin Reward Telah Ditambahkan!
                      </p>
                    </div>

                    {/* Detail cards below */}
                    <div className="warga-rincian-card">
                      <div className="warga-rincian-header">
                        <div>
                          <h4 className="warga-rincian-title">Rincian Pemeriksaan Petugas</h4>
                          <span className="warga-rincian-subtitle">Hasil verifikasi lengkap untuk setoran ini</span>
                        </div>
                      </div>
                      <div className="warga-rincian-grid">
                        <div className="warga-rincian-row">
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Berat Dilaporkan</div>
                            <div className="warga-rincian-cell-value">
                              {currentSetoran.perkiraan_berat_kg ? `${currentSetoran.perkiraan_berat_kg} kg` : "-"}
                            </div>
                          </div>
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Berat Aktual</div>
                            <div className="warga-rincian-cell-value highlight-val">
                              {currentSetoran.berat_aktual_kg ? `${currentSetoran.berat_aktual_kg} kg` : "Tidak tercatat"}
                            </div>
                          </div>
                        </div>
                        <div className="warga-rincian-row">
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Kondisi Sampah</div>
                            <div className="warga-rincian-cell-value highlight-green">
                              {currentSetoran.kondisi_sampah || "Tidak tercatat"}
                            </div>
                          </div>
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Jenis Sampah</div>
                            <div className="warga-rincian-cell-value">
                              {currentSetoran.jenis_sampah_terverifikasi || currentSetoran.jenis_sampah}
                            </div>
                          </div>
                        </div>
                      </div>

                      {currentSetoran.foto_bukti_url && (
                        <div style={{ marginTop: "14px" }}>
                          <a
                            href={resolveFotoUrl(currentSetoran.foto_bukti_url)}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: "inline-block",
                              padding: "6px 14px",
                              background: "#e0f2fe",
                              color: "#0284c7",
                              borderRadius: "6px",
                              fontSize: "0.8rem",
                              fontWeight: 600,
                              textDecoration: "none",
                            }}
                          >
                            &#x1F4F7; Lihat Foto Bukti Pengambilan
                          </a>
                        </div>
                      )}

                      {currentSetoran.catatan_petugas && (
                        <div className="warga-rincian-note-box" style={{ marginTop: "12px" }}>
                          <span>💬</span>
                          <span>
                            <strong>Catatan Petugas:</strong> {currentSetoran.catatan_petugas}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Alur Validasi Completed */}
                    <div className="warga-alur-card">
                      <h4 className="warga-alur-title">Alur Validasi (Selesai)</h4>
                      <div className="warga-alur-steps">
                        <div className="warga-alur-step-item">
                          <div className="warga-alur-step-circle active">1</div>
                          <div className="warga-alur-step-content">
                            <div className="warga-alur-step-title">Laporan dibuat warga</div>
                            <div className="warga-alur-step-desc">
                              {currentSetoran.perkiraan_berat_kg} kg &bull; {currentSetoran.jenis_sampah}
                            </div>
                          </div>
                        </div>
                        <div className="warga-alur-step-item">
                          <div className="warga-alur-step-circle active">2</div>
                          <div className="warga-alur-step-content">
                            <div className="warga-alur-step-title">QR dipindai petugas</div>
                            <div className="warga-alur-step-desc">
                              Petugas armada telah memindai QR code di lokasi.
                            </div>
                          </div>
                        </div>
                        <div className="warga-alur-step-item">
                          <div className="warga-alur-step-circle active">3</div>
                          <div className="warga-alur-step-content">
                            <div className="warga-alur-step-title">Kebersihan & berat diperiksa</div>
                            <div className="warga-alur-step-desc">
                              Selesai: {currentSetoran.berat_aktual_kg} kg ({currentSetoran.kondisi_sampah}) &bull; +{currentSetoran.poin_diperoleh || 0} poin
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="warga-status-terbaru-card">
                      <div className="warga-status-header-row">
                        <span className="warga-status-label-badge">
                          STATUS TERBARU
                        </span>
                        <span className="warga-status-time">
                          {currentSetoran.waktu_pemeriksaan
                            ? new Date(currentSetoran.waktu_pemeriksaan).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                            : currentSetoran.waktu_setor
                            ? new Date(currentSetoran.waktu_setor).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                            : "Menunggu update"}
                        </span>
                      </div>
                      <h3 className="warga-status-heading">
                        {currentSetoran.status}
                      </h3>
                      <p className="warga-status-subtext">
                        {currentSetoran.status === "Sedang Diproses"
                          ? "Petugas armada sedang menimbang dan memeriksa kebersihan sampah di lokasi."
                          : "Tunjukkan QR permanen kepada petugas ketika sampah dijemput. Status akan berubah otomatis saat di-scan."}
                      </p>
                    </div>

                    {/* Card 2: Rincian Pemeriksaan */}
                    <div className="warga-rincian-card">
                      <div className="warga-rincian-header">
                        <div>
                          <h4 className="warga-rincian-title">Rincian Pemeriksaan Petugas</h4>
                          <span className="warga-rincian-subtitle">Data setoran terhubung otomatis dengan QR permanen</span>
                        </div>
                      </div>
                      <div className="warga-rincian-grid">
                        <div className="warga-rincian-row">
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Berat Dilaporkan</div>
                            <div className="warga-rincian-cell-value">
                              {currentSetoran.perkiraan_berat_kg ? `${currentSetoran.perkiraan_berat_kg} kg` : "-"}
                            </div>
                          </div>
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Berat Aktual</div>
                            <div className="warga-rincian-cell-value">
                              {currentSetoran.berat_aktual_kg ? `${currentSetoran.berat_aktual_kg} kg` : "Menunggu timbang petugas"}
                            </div>
                          </div>
                        </div>
                        <div className="warga-rincian-row">
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Kondisi Sampah</div>
                            <div className="warga-rincian-cell-value">
                              {currentSetoran.kondisi_sampah || "Menunggu pemeriksaan"}
                            </div>
                          </div>
                          <div className="warga-rincian-cell">
                            <div className="warga-rincian-cell-label">Jenis Sampah</div>
                            <div className="warga-rincian-cell-value">
                              {currentSetoran.jenis_sampah_terverifikasi || currentSetoran.jenis_sampah}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Alur Validasi */}
                    <div className="warga-alur-card">
                      <h4 className="warga-alur-title">Alur Validasi</h4>
                      <div className="warga-alur-steps">
                        <div className="warga-alur-step-item">
                          <div className="warga-alur-step-circle active">1</div>
                          <div className="warga-alur-step-content">
                            <div className="warga-alur-step-title">Laporan dibuat warga</div>
                            <div className="warga-alur-step-desc">
                              {currentSetoran.perkiraan_berat_kg} kg &bull; {currentSetoran.jenis_sampah}
                            </div>
                          </div>
                        </div>

                        <div className="warga-alur-step-item">
                          <div className={`warga-alur-step-circle ${alurStep >= 2 ? "active" : "pending"}`}>
                            2
                          </div>
                          <div className="warga-alur-step-content">
                            <div className="warga-alur-step-title">QR dipindai petugas</div>
                            <div className="warga-alur-step-desc">
                              {alurStep >= 2
                                ? "Petugas armada telah memindai QR code permanen di lokasi."
                                : "Identitas dan laporan terbuka otomatis saat QR di-scan petugas."}
                            </div>
                          </div>
                        </div>

                        <div className="warga-alur-step-item">
                          <div className={`warga-alur-step-circle ${alurStep >= 3 ? "active" : "pending"}`}>
                            3
                          </div>
                          <div className="warga-alur-step-content">
                            <div className="warga-alur-step-title">Kebersihan & berat diperiksa</div>
                            <div className="warga-alur-step-desc">
                              {alurStep >= 3
                                ? `Selesai: ${currentSetoran.berat_aktual_kg} kg (${currentSetoran.kondisi_sampah})`
                                : "Hasil dikirim langsung sebagai pemberitahuan."}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
        {activeMenu === "panduan" && (
          <div className="warga-content-body">
            <div className="warga-guide-top-grid">
              <div className="warga-category-card organik">
                <div className="warga-cat-header">
                  <span className="warga-cat-title"><span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconLeaf size={18} /> Organik</span></span>
                </div>
                <ul className="warga-cat-bullet-list">
                  <li>Sisa makanan &amp; nasi</li>
                  <li>Kulit buah &amp; sayuran</li>
                  <li>Daun kering &amp; ranting</li>
                  <li>Ampas kopi &amp; teh</li>
                  <li>Cangkang telur</li>
                  <li>Kertas tisu bekas</li>
                </ul>
                <div className="warga-cat-footer-pill green">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconLightbulb size={14} /> Kompos dalam 2–4 minggu</span>
                </div>
              </div>
              <div className="warga-category-card anorganik">
                <div className="warga-cat-header">
                  <span className="warga-cat-title"><span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconRecycle size={18} /> Anorganik</span></span>
                </div>
                <ul className="warga-cat-bullet-list">
                  <li>Botol plastik (PETE/HDPE)</li>
                  <li>Kaleng aluminium &amp; besi</li>
                  <li>Kertas &amp; karton bersih</li>
                  <li>Kaca &amp; botol beling</li>
                  <li>Plastik keras (PP, HDPE)</li>
                  <li>Aluminium foil bersih</li>
                </ul>
                <div className="warga-cat-footer-pill blue">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconLightbulb size={14} /> Setorkan ke bank sampah untuk poin</span>
                </div>
              </div>
              <div className="warga-category-card residu">
                <div className="warga-cat-header">
                  <span className="warga-cat-title"><span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconTrash size={18} /> Residu</span></span>
                </div>
                <ul className="warga-cat-bullet-list">
                  <li>Styrofoam &amp; busa</li>
                  <li>Popok bayi &amp; diaper</li>
                  <li>Plastik multilayer snack</li>
                  <li>Karet &amp; ban bekas</li>
                  <li>Baterai &amp; lampu bekas*</li>
                  <li>Obat kadaluarsa*</li>
                </ul>
                <div className="warga-cat-footer-pill orange">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconLightbulb size={14} /> Minimasi penggunaan produk residu</span>
                </div>
              </div>
            </div>
            <div className="warga-panel-card">
              <div style={{ marginBottom: "18px" }}>
                <h3
                  className="warga-card-title"
                  style={{ marginBottom: "4px" }}
                >
                  Panduan Kode Plastik Daur Ulang
                </h3>
                <p style={{ fontSize: "0.86rem", color: "#64748b" }}>
                  Cek kode segitiga di bawah produk plastik kamu
                </p>
              </div>
              <div className="warga-resin-guide-grid">
                {PLASTIC_TYPES.map((plastic) => (
                  <div key={plastic.id} className="warga-resin-guide-card">
                    <span
                      className="warga-resin-badge"
                      style={{ backgroundColor: plastic.color }}
                    >
                      {plastic.code}
                    </span>
                    <strong className="warga-resin-title">
                      {plastic.name}
                    </strong>
                    <p className="warga-resin-sub">{plastic.sub}</p>
                    <span
                      className="warga-resin-bonus"
                      style={{ color: plastic.color }}
                    >
                      +{plastic.rate} poin/kg
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {activeMenu === "profil" && (
          <div className="warga-content-body">
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }}>
              {/* FOTO PROFIL CARD */}
              <div className="warga-panel-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "28px 24px" }}>
                <div style={{ position: "relative", marginBottom: "16px" }}>
                  <div style={{
                    width: "120px", height: "120px", borderRadius: "50%",
                    overflow: "hidden", display: "flex", alignItems: "center",
                    justifyContent: "center", background: "#166534",
                    color: "#fff", fontSize: "2.5rem", fontWeight: 800,
                    border: "4px solid #e0f2fe",
                  }}>
                    {photoPreviewUrl ? (
                      <img
                        src={photoPreviewUrl}
                        alt="Preview foto profil"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : displayFotoProfil ? (
                      <img
                        src={displayFotoProfil}
                        alt={displayWargaName}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      displayAvatar
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => document.getElementById("foto-profil-input")?.click()}
                    disabled={isUploadingPhoto || isDeletingPhoto}
                    style={{
                      position: "absolute", bottom: "4px", right: "4px",
                      width: "34px", height: "34px", borderRadius: "50%",
                      background: "#0284c7", color: "#fff", border: "2px solid #fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                    }}
                    title="Ganti foto profil"
                  >
                    <IconCamera size={16} />
                  </button>
                </div>
                <h3 className="warga-card-title" style={{ margin: "0 0 6px" }}>
                  Foto Profil
                </h3>
                <p style={{ fontSize: "0.82rem", color: "#64748b", margin: "0 0 12px", textAlign: "center" }}>
                  Format: JPEG, PNG, WEBP. Maksimal 2 MB.
                </p>
                <input
                  id="foto-profil-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: "none" }}
                  onChange={handleSelectPhoto}
                />
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                  <button
                    type="button"
                    onClick={handleUploadPhoto}
                    disabled={!selectedPhotoFile || isUploadingPhoto || isDeletingPhoto}
                    style={{
                      padding: "8px 20px", borderRadius: "8px",
                      background: selectedPhotoFile ? "#166534" : "#e2e8f0",
                      color: selectedPhotoFile ? "#fff" : "#94a3b8",
                      border: "none", cursor: "pointer", fontWeight: 700, fontSize: "0.85rem",
                    }}
                  >
                    {isUploadingPhoto ? "Mengunggah..." : "Unggah Foto"}
                  </button>
                  {(displayFotoProfil || photoPreviewUrl) && (
                    <button
                      type="button"
                      onClick={handleDeletePhoto}
                      disabled={isDeletingPhoto || isUploadingPhoto}
                      style={{
                        padding: "8px 20px", borderRadius: "8px",
                        background: "#fee2e2", color: "#b91c1c", border: "none",
                        cursor: "pointer", fontWeight: 700, fontSize: "0.85rem",
                      }}
                    >
                      {isDeletingPhoto ? "Menghapus..." : "Hapus Foto"}
                    </button>
                  )}
                </div>
                {selectedPhotoFile && (
                  <p style={{ fontSize: "0.78rem", color: "#0284c7", marginTop: "10px", fontWeight: 600 }}>
                    Foto baru dipilih: {selectedPhotoFile.name} •{" "}
                    {(selectedPhotoFile.size / 1024).toFixed(1)} KB
                  </p>
                )}
              </div>

              {/* FORM PROFIL CARD */}
              <div className="warga-panel-card" style={{ padding: "24px" }}>
                <h3 className="warga-card-title" style={{ marginBottom: "18px" }}>
                  Data Pribadi
                </h3>
                {profileLoading && (
                  <div style={{
                    padding: "14px 16px", background: "#f1f5f9", borderRadius: "8px",
                    color: "#475569", fontSize: "0.88rem", marginBottom: "14px",
                  }}>
                    ⏳ Memuat data profil...
                  </div>
                )}
                {profileMsg && (
                  <div
                    style={{
                      padding: "12px 16px",
                      background: profileMsg.type === "success" ? "#d1fae5" : "#fee2e2",
                      color: profileMsg.type === "success" ? "#065f46" : "#b91c1c",
                      borderRadius: "8px",
                      fontSize: "0.86rem",
                      marginBottom: "14px",
                    }}
                  >
                    {profileMsg.text}
                  </div>
                )}
                <form
                  onSubmit={handleSaveProfile}
                  style={{ display: "flex", flexDirection: "column", gap: "14px" }}
                >
                  <div className="warga-form-group">
                    <label className="warga-form-label">Nama Lengkap *</label>
                    <input
                      type="text"
                      className="warga-form-input"
                      value={profileForm.nama}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, nama: e.target.value })
                      }
                      placeholder="Nama lengkap sesuai KTP"
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </div>
                  <div className="warga-form-group">
                    <label className="warga-form-label">Email</label>
                    <input
                      type="email"
                      className="warga-form-input"
                      value={displayWargaEmail}
                      readOnly
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        cursor: "not-allowed",
                      }}
                    />
                    <p style={{ fontSize: "0.75rem", color: "#94a3b8", margin: "4px 0 0" }}>
                      Email tidak dapat diubah.
                    </p>
                  </div>
                  <div className="warga-form-group">
                    <label className="warga-form-label">Nomor HP</label>
                    <input
                      type="tel"
                      className="warga-form-input"
                      value={profileForm.no_hp}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          no_hp: e.target.value.replace(/[^\d+]/g, ""),
                        })
                      }
                      placeholder="08xxxxxxxxxx"
                      maxLength={20}
                    />
                  </div>
                  <div className="warga-form-group">
                    <label className="warga-form-label">Alamat Rumah</label>
                    <input
                      type="text"
                      className="warga-form-input"
                      value={profileForm.alamat_rumah}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, alamat_rumah: e.target.value })
                      }
                      placeholder="Contoh: Jl. Melati No. 12"
                      maxLength={255}
                    />
                  </div>
                  <div className="warga-form-row-2">
                    <div className="warga-form-group">
                      <label className="warga-form-label">RT (opsional)</label>
                      <input
                        type="text"
                        className="warga-form-input"
                        value={profileForm.rt}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            rt: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        placeholder="contoh: 03"
                        inputMode="numeric"
                        maxLength={3}
                      />
                    </div>
                    <div className="warga-form-group">
                      <label className="warga-form-label">RW (opsional)</label>
                      <input
                        type="text"
                        className="warga-form-input"
                        value={profileForm.rw}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            rw: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        placeholder="contoh: 05"
                        inputMode="numeric"
                        maxLength={3}
                      />
                    </div>
                  </div>
                  <div className="warga-form-group">
                    <label className="warga-form-label">
                      Patokan (opsional)
                    </label>
                    <input
                      type="text"
                      className="warga-form-input"
                      value={profileForm.patokan}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          patokan: e.target.value,
                        })
                      }
                      placeholder="contoh: depan masjid, pagar hijau"
                      maxLength={80}
                    />
                  </div>
                  {profileForm.alamat_rumah.trim() && pratinjauAlamatProfil && (
                    <div className="warga-alamat-pratinjau">
                      <span>Alamat lengkap</span>
                      <strong>{pratinjauAlamatProfil}</strong>
                    </div>
                  )}
                  <div className="warga-form-row-2">
                    <div className="warga-form-group">
                      <label className="warga-form-label">Kecamatan</label>
                      <select
                        className="warga-form-select"
                        value={profileForm.kecamatan}
                        onChange={(e) => {
                          const kec = e.target.value;
                          setProfileForm({
                            ...profileForm,
                            kecamatan: kec,
                            kelurahan: "",
                          });
                        }}
                      >
                        <option value="">-- Pilih Kecamatan --</option>
                        {kecamatanOptions.map((k) => (
                          <option key={k.id} value={k.nama}>
                            {k.nama}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="warga-form-group">
                      <label className="warga-form-label">Kelurahan</label>
                      <select
                        className="warga-form-select"
                        value={profileForm.kelurahan}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, kelurahan: e.target.value })
                        }
                        disabled={!profileForm.kecamatan}
                      >
                        <option value="">
                          -- {profileForm.kecamatan ? "Pilih Kelurahan" : "Pilih kecamatan dulu"} --
                        </option>
                        {kelurahanOptions.map((l) => (
                          <option key={l.id} value={l.nama}>
                            {l.nama}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="warga-btn-primary"
                    disabled={profileLoading || isSavingProfile}
                    style={{
                      width: "100%",
                      padding: "12px",
                      fontSize: "0.95rem",
                      marginTop: "4px",
                    }}
                  >
                    {isSavingProfile ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
        {activeMenu === "chat" && <WargaChat />}
        {activeMenu === "tracking" && (
          <div className="warga-content-body">
            {/* TPS available across the resident's registered district */}
            <div
              className="warga-panel-card"
              style={{ padding: "16px 20px", marginBottom: "18px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "10px",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    color: "#334155",
                  }}
                >
                  TPS Melayani Wilayah Kelurahan{" "}
                  <strong style={{ color: "#166534" }}>{displayKelurahanRaw || "profil Anda"}</strong>{" "}
                  <span style={{ color: "#64748b", fontWeight: 500 }}>(Kecamatan {displayKecamatanRaw || "Surabaya"}):</span>
                </div>
                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                  Menampilkan {kelurahanTpsList.length} TPS dari database
                </span>
              </div>
              <div
                className="warga-tps-chip-row"
                style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
              >
                {kelurahanTpsList.map((tps) => {
                  const colorClass = tps.capacity == null ? "gray" : tps.statusColor;
                  const servesMyKelurahan = tps.kelurahanList?.some(
                    (k) => k.toLowerCase() === (displayKelurahanRaw || "").toLowerCase()
                  );
                  return (
                    <button
                      key={tps.id}
                      type="button"
                      className={`warga-tps-chip ${String(selectedTpsId) === String(tps.id) ? "active" : ""}`}
                      onClick={() => setSelectedTpsId(tps.id)}
                    >
                      <span
                        className="warga-chip-dot"
                        style={{
                          backgroundColor:
                            tps.dotColor ||
                            (colorClass === "red"
                              ? "#ef4444"
                              : colorClass === "yellow"
                                ? "#f59e0b"
                                : "#16a34a"),
                        }}
                      ></span>
                      <span>
                        {tps.nama} ({tps.capacity == null ? "Belum ada data kapasitas" : `${tps.capacity}%`})
                      </span>
                      {servesMyKelurahan && (
                        <span
                          style={{
                            fontSize: "0.68rem",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            background: "rgba(22, 101, 52, 0.12)",
                            color: "#166534",
                            fontWeight: 700,
                            marginLeft: "4px",
                          }}
                        >
                          Kelurahan Anda
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="warga-tracking-grid">
              {/* Left Column: Interactive Leaflet Kelurahan Map */}
              <div
                className="warga-panel-card"
                style={{ flex: 1.6, padding: "16px" }}
              >
                <KelurahanMap
                  tpsList={kelurahanTpsList}
                  selectedTpsId={selectedTpsId}
                  onSelectTps={(tps) => setSelectedTpsId(tps.id)}
                  selectedKelurahan={selectedKelurahan}
                  currentKecamatan={displayKecamatanRaw}
                />
              </div>

              {/* Right Column: 2 Stacked Status Detail Cards */}
              <div className="warga-tracking-right-col" style={{ flex: 1 }}>
                {selectedTps ? (
                  <>
                    {/* Card 1: Selected TPS Details & Progress */}
                    <div className="warga-panel-card">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "8px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.78rem",
                            color: "#64748b",
                            fontWeight: 600,
                          }}
                        >
                          TPS Terpilih &bull; Kelurahan {selectedTps.kelurahanList?.join(", ") || displayKelurahanRaw} (Kec. {displayKecamatanRaw})
                        </span>
                        <span
                          className={`warga-status-tag ${selectedTps.statusColor}`}
                        >
                          {selectedTps.statusText.toUpperCase()}
                        </span>
                      </div>

                      <h4
                        style={{
                          fontSize: "1.25rem",
                          fontWeight: 700,
                          color: "#0f172a",
                          marginBottom: "4px",
                        }}
                      >
                        {selectedTps.nama}
                      </h4>
                      <div
                        style={{
                          fontSize: "0.82rem",
                          color: "#64748b",
                          marginBottom: "12px",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconMapPin size={15} /> {selectedTps.lokasi}</span>
                      </div>

                      <div
                        className="warga-bar-track"
                        style={{ height: "8px", marginBottom: "8px" }}
                      >
                        <div
                          className={`warga-bar-fill ${selectedTps.statusColor}`}
                          style={{ width: `${selectedTps.capacity ?? 0}%` }}
                        ></div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          color: "#475569",
                          marginBottom: "14px",
                        }}
                      >
                        <span>Kapasitas Terisi</span>
                        <span>
                          {selectedTps.capacity == null
                            ? "Belum ada laporan terverifikasi"
                            : `${selectedTps.capacity}%`}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "8px",
                          padding: "10px 12px",
                          background: "#f8fafc",
                          borderRadius: "10px",
                          fontSize: "0.78rem",
                          marginBottom: "14px",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <div>
                          <span style={{ color: "#64748b" }}>Jenis:</span>{" "}
                          <strong>{selectedTps.jenisTps || "Belum ada data"}</strong>
                        </div>
                        <div>
                          <span style={{ color: "#64748b" }}>
                            Daya Tampung:
                          </span>{" "}
                          <strong>
                            {selectedTps.dayaTampungM3 == null
                              ? "Belum ada data"
                              : `${selectedTps.dayaTampungM3} m³`}
                          </strong>
                        </div>
                        <div style={{ gridColumn: "span 2" }}>
                          <span style={{ color: "#64748b" }}>Kontainer:</span>{" "}
                          <strong>{selectedTps.jumlahContainer || "Belum ada data"}</strong>
                        </div>
                        <div style={{ gridColumn: "span 2" }}>
                          <span style={{ color: "#64748b" }}>Cakupan Kelurahan:</span>{" "}
                          <strong style={{ color: "#166534" }}>
                            {selectedTps.kelurahanList && selectedTps.kelurahanList.length > 0
                              ? selectedTps.kelurahanList.join(", ")
                              : `Kelurahan ${displayKelurahanRaw || "-"}`}
                          </strong>
                        </div>

                        <div style={{ fontSize: "0.82rem", color: "#475569", marginBottom: "14px" }}>
                          <div>
                            Persentase tersisa:{" "}
                            <strong>
                              {selectedTps.remainingPercent == null
                                ? "Belum ada laporan terverifikasi"
                                : `${selectedTps.remainingPercent}%`}
                            </strong>
                          </div>
                          <div>
                            Volume aktual:{" "}
                            <strong>
                              {selectedTps.volumeActualM3 == null
                                ? "Belum ada laporan terverifikasi"
                                : `${selectedTps.volumeActualM3} m³`}
                            </strong>
                          </div>
                          <div>
                            Monitoring terakhir:{" "}
                            <strong>
                              {selectedTps.lastMonitoringAt
                                ? new Date(selectedTps.lastMonitoringAt).toLocaleString("id-ID")
                                : "Belum ada laporan terverifikasi"}
                            </strong>
                          </div>
                        </div>
                        <div style={{ gridColumn: "span 2" }}>
                          <span style={{ color: "#64748b" }}>
                            Status Operasional:
                          </span>{" "}
                          <strong
                            style={{
                              color:
                                selectedTps.status === "Aktif"
                                  ? "#16a34a"
                                  : "#ef4444",
                            }}
                          >
                            {selectedTps.status || "Aktif"}
                          </strong>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: "flex", gap: "8px" }}>
                        {Number.isFinite(selectedTps.lat) &&
                          Number.isFinite(selectedTps.lng) && (
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedTps.lat},${selectedTps.lng}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                flex: 1,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                padding: "9px 12px",
                                borderRadius: "8px",
                                background: "#0284c7",
                                color: "#ffffff",
                                fontWeight: 600,
                                fontSize: "0.82rem",
                                textDecoration: "none",
                              }}
                            >
                              <IconCompass size={16} />
                              <span>Rute Google Maps</span>
                            </a>
                          )}
                        <button
                          type="button"
                          onClick={() => setShowLaporanModal(true)}
                          style={{
                            padding: "9px 14px",
                            borderRadius: "8px",
                            background: "#fee2e2",
                            color: "#b91c1c",
                            border: "1px solid #fecaca",
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                          title="Lapor kendala TPS ke DLH Surabaya"
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><IconMegaphone size={15} /> Lapor Kendala</span>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div
                    className="warga-panel-card"
                    style={{ color: "#64748b", fontSize: "0.85rem" }}
                  >
                    {tpsLoading
                      ? "Memuat data TPS dari server..."
                      : tpsError || `Belum ada TPS aktif di Kelurahan ${displayKelurahanRaw || "-"} / Kecamatan ${displayKecamatanRaw || "-"}.`}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL: EDIT / TAMBAH RINCIAN PEMERIKSAAN PETUGAS          */}
      {/* ========================================================= */}
      {showRincianModal && (
        <div
          className="warga-modal-backdrop"
          onClick={() => setShowRincianModal(false)}
        >
          <div
            className="warga-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="warga-modal-header">
              <h3 className="warga-modal-title">
                {modalMode === "edit"
                  ? "✏️ Edit Rincian Pemeriksaan"
                  : "➕ Tambah Data Pemeriksaan"}
              </h3>
              <button
                type="button"
                className="warga-modal-close-btn"
                onClick={() => setShowRincianModal(false)}
              >
                &times;
              </button>
            </div>

            {/* Tabs */}
            <div className="warga-modal-tabs">
              <button
                type="button"
                className={`warga-modal-tab-btn ${activeModalTab === "utama" ? "active" : ""}`}
                onClick={() => setActiveModalTab("utama")}
              >
                Form Data Utama
              </button>
              <button
                type="button"
                className={`warga-modal-tab-btn ${activeModalTab === "tambah-item" ? "active" : ""}`}
                onClick={() => setActiveModalTab("tambah-item")}
              >
                Tambah Item Tambahan
              </button>
            </div>

            {/* Modal Body */}
            <div className="warga-modal-body">
              {activeModalTab === "utama" ? (
                <form
                  id="rincian-edit-form"
                  onSubmit={handleSaveRincian}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  {/* Quick Presets */}
                  <div>
                    <span className="warga-form-label">Preset Cepat Demo:</span>
                    <div className="warga-quick-presets">
                      <button
                        type="button"
                        className="warga-preset-pill"
                        onClick={() => handleQuickPreset("default")}
                      >
                        🔄 Reset ke Menunggu
                      </button>
                      <button
                        type="button"
                        className="warga-preset-pill"
                        onClick={() => handleQuickPreset("process")}
                      >
                        ⏳ Sedang Diproses
                      </button>
                      <button
                        type="button"
                        className="warga-preset-pill"
                        onClick={() => handleQuickPreset("verified")}
                      >
                        &#x2705; Selesai Divalidasi (3.8 kg, Bersih)
                      </button>
                    </div>
                  </div>

                  <div className="warga-form-row-2">
                    <div className="warga-form-group">
                      <label className="warga-form-label">
                        Kode Validasi / QR:
                      </label>
                      <input
                        type="text"
                        className="warga-form-input"
                        value={rincianForm.kodeValidasi}
                        onChange={(e) =>
                          setRincianForm({
                            ...rincianForm,
                            kodeValidasi: e.target.value,
                          })
                        }
                        placeholder="Contoh: SP-2025-0042"
                        required
                      />
                    </div>
                    <div className="warga-form-group">
                      <label className="warga-form-label">
                        Status Validasi:
                      </label>
                      <select
                        className="warga-form-select"
                        value={rincianForm.status}
                        onChange={(e) =>
                          setRincianForm({
                            ...rincianForm,
                            status: e.target.value,
                          })
                        }
                      >
                        <option value="Menunggu pengambilan">
                          Menunggu pengambilan
                        </option>
                        <option value="Sedang Diproses Petugas">
                          Sedang Diproses Petugas
                        </option>
                        <option value="Sudah Divalidasi / Selesai">
                          Sudah Divalidasi / Selesai
                        </option>
                        <option value="Perlu Pemeriksaan Ulang">
                          Perlu Pemeriksaan Ulang
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="warga-form-row-2">
                    <div className="warga-form-group">
                      <label className="warga-form-label">
                        Berat Dilaporkan:
                      </label>
                      <input
                        type="text"
                        className="warga-form-input"
                        value={rincianForm.beratDilaporkan}
                        onChange={(e) =>
                          setRincianForm({
                            ...rincianForm,
                            beratDilaporkan: e.target.value,
                          })
                        }
                        placeholder="Contoh: 3.5 kg"
                        required
                      />
                    </div>
                    <div className="warga-form-group">
                      <label className="warga-form-label">Berat Aktual:</label>
                      <input
                        type="text"
                        className="warga-form-input"
                        value={rincianForm.beratAktual}
                        onChange={(e) =>
                          setRincianForm({
                            ...rincianForm,
                            beratAktual: e.target.value,
                          })
                        }
                        placeholder="Contoh: Menunggu timbang atau 3.8 kg"
                        required
                      />
                    </div>
                  </div>

                  <div className="warga-form-row-2">
                    <div className="warga-form-group">
                      <label className="warga-form-label">
                        Kondisi Sampah:
                      </label>
                      <select
                        className="warga-form-select"
                        value={rincianForm.kondisiSampah}
                        onChange={(e) =>
                          setRincianForm({
                            ...rincianForm,
                            kondisiSampah: e.target.value,
                          })
                        }
                      >
                        <option value="Menunggu pemeriksaan">
                          Menunggu pemeriksaan
                        </option>
                        <option value="Bersih & Terpilah">
                          Bersih & Terpilah
                        </option>
                        <option value="Kering Bersih">Kering Bersih</option>
                        <option value="Sedikit Kotor">Sedikit Kotor</option>
                        <option value="Tercampur Organik">
                          Tercampur Organik
                        </option>
                      </select>
                    </div>
                    <div className="warga-form-group">
                      <label className="warga-form-label">Jenis Sampah:</label>
                      <input
                        type="text"
                        className="warga-form-input"
                        value={rincianForm.jenisSampah}
                        onChange={(e) =>
                          setRincianForm({
                            ...rincianForm,
                            jenisSampah: e.target.value,
                          })
                        }
                        placeholder="Contoh: PETE, HDPE"
                        required
                      />
                    </div>
                  </div>

                  <div className="warga-form-group">
                    <label className="warga-form-label">
                      Catatan Tambahan Petugas (Opsional):
                    </label>
                    <textarea
                      rows="2"
                      className="warga-form-textarea"
                      value={rincianForm.catatanPetugas}
                      onChange={(e) =>
                        setRincianForm({
                          ...rincianForm,
                          catatanPetugas: e.target.value,
                        })
                      }
                      placeholder="Catatan hasil timbang atau kondisi pilahan warga..."
                    ></textarea>
                  </div>
                </form>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  <p
                    style={{ fontSize: "0.84rem", color: "#64748b", margin: 0 }}
                  >
                    Tambahkan item pemeriksaan atau jenis sampah tambahan ke
                    dalam rincian dan QR code ini.
                  </p>

                  <div className="warga-form-group">
                    <label className="warga-form-label">
                      Nama Item / Kategori:
                    </label>
                    <input
                      type="text"
                      className="warga-form-input"
                      value={newItemLabel}
                      onChange={(e) => setNewItemLabel(e.target.value)}
                      placeholder="Contoh: Sampah Tambahan, Petugas Lapangan, Reward Estimasi"
                    />
                  </div>

                  <div className="warga-form-group">
                    <label className="warga-form-label">
                      Nilai / Detail Keterangan:
                    </label>
                    <input
                      type="text"
                      className="warga-form-input"
                      value={newItemValue}
                      onChange={(e) => setNewItemValue(e.target.value)}
                      placeholder="Contoh: Kardus Karton 1.2 kg, Truk Armada #02, +150 Poin"
                    />
                  </div>

                  <button
                    type="button"
                    className="warga-btn-primary"
                    onClick={handleAddExtraItem}
                    style={{ alignSelf: "flex-start" }}
                  >
                    ➕ Tambahkan ke Daftar
                  </button>

                  {/* Preview Current Extra Items */}
                  <div style={{ marginTop: "10px" }}>
                    <span className="warga-form-label">
                      Daftar Item Tambahan Saat Ini:
                    </span>
                    {rincianForm.itemsTambahan &&
                    rincianForm.itemsTambahan.length > 0 ? (
                      <div
                        className="warga-extra-items-list"
                        style={{ marginTop: "8px" }}
                      >
                        {rincianForm.itemsTambahan.map((it, idx) => (
                          <div key={idx} className="warga-extra-item-chip">
                            <span className="dot"></span>
                            <span>
                              <strong>{it.label}:</strong> {it.value}
                            </span>
                            <button
                              type="button"
                              className="remove-chip-btn"
                              onClick={() => {
                                const filtered =
                                  rincianForm.itemsTambahan.filter(
                                    (_, i) => i !== idx,
                                  );
                                setRincianForm({
                                  ...rincianForm,
                                  itemsTambahan: filtered,
                                });
                              }}
                            >
                              &times;
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p
                        style={{
                          fontSize: "0.8rem",
                          color: "#94a3b8",
                          fontStyle: "italic",
                          margin: "6px 0 0 0",
                        }}
                      >
                        Belum ada item tambahan. Isi formulir di atas untuk
                        menambahkan.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="warga-modal-footer">
              <button
                type="button"
                className="warga-btn-secondary"
                onClick={() => setShowRincianModal(false)}
              >
                Batal
              </button>
              <button
                type="submit"
                form="rincian-edit-form"
                className="warga-btn-primary"
                onClick={(e) => {
                  if (activeModalTab === "tambah-item") {
                    handleSaveRincian(e);
                  }
                }}
              >
                💾 Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: PREVIEW ISI KODE QR                                */}
      {/* ========================================================= */}
      {showQrPreviewModal && (
        <div
          className="warga-modal-backdrop"
          onClick={() => setShowQrPreviewModal(false)}
        >
          <div
            className="warga-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="warga-modal-header">
              <h3 className="warga-modal-title">📱 Isi Teks Kode QR Asli</h3>
              <button
                type="button"
                className="warga-modal-close-btn"
                onClick={() => setShowQrPreviewModal(false)}
              >
                &times;
              </button>
            </div>

            <div className="warga-modal-body">
              <p style={{ fontSize: "0.85rem", color: "#475569", margin: 0 }}>
                Berikut adalah isi data nyata yang terenkode di dalam QR Code.
                Ketika kamera HP atau Google Lens memindai QR, teks ini akan
                langsung terbaca:
              </p>

              <div className="warga-preview-code-block">{legacyQrText}</div>
            </div>

            <div className="warga-modal-footer">
              <button
                type="button"
                className="warga-btn-secondary"
                onClick={() => setShowQrPreviewModal(false)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="warga-btn-primary"
                onClick={handleCopyQrText}
              >
                📋 {copyFeedback ? "Tersalin!" : "Salin Teks QR"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: PREVIEW ISI KODE QR PERMANEN                          */}
      {/* ========================================================= */}
      {showPermanentQrPreviewModal && (
        <div
          className="warga-modal-backdrop"
          onClick={() => setShowPermanentQrPreviewModal(false)}
        >
          <div
            className="warga-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="warga-modal-header">
              <h3 className="warga-modal-title">📱 Isi Teks Kode QR Permanen</h3>
              <button
                type="button"
                className="warga-modal-close-btn"
                onClick={() => setShowPermanentQrPreviewModal(false)}
              >
                &times;
              </button>
            </div>

            <div className="warga-modal-body">
              <p style={{ fontSize: "0.85rem", color: "#475569", margin: 0 }}>
                Berikut adalah isi data nyata yang terenkode di dalam QR Code Permanen.
                QR ini ditempel di tempat sampah/pagar rumah. Ketika petugas memindai QR,
                sistem akan mengenali identitas warga dan mencari setoran aktif:
              </p>

              <div className="warga-preview-code-block">{permanentQrText}</div>
            </div>

            <div className="warga-modal-footer">
              <button
                type="button"
                className="warga-btn-secondary"
                onClick={() => setShowPermanentQrPreviewModal(false)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="warga-btn-primary"
                onClick={handleCopyPermanentQrText}
              >
                📋 {copyPermanentFeedback ? "Tersalin!" : "Salin Teks QR"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: KONFIRMASI PENUKARAN E-WALLET (MULTI-STEP FORM)    */}
      {/* ========================================================= */}
      {showTukarModal && selectedRewardPkg && (
        <div
          className="warga-modal-backdrop"
          onClick={() => setShowTukarModal(false)}
        >
          <div
            className="warga-ewallet-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* STEP 1: PILIH E-WALLET */}
            {modalStep === "select-ewallet" && (
              <>
                <div className="warga-ewallet-modal-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 12 20 22 4 22 4 12"></polyline>
                    <rect x="2" y="7" width="20" height="5"></rect>
                    <line x1="12" y1="22" x2="12" y2="7"></line>
                    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
                  </svg>
                </div>

                <h3 className="warga-ewallet-modal-title">
                  Konfirmasi Penukaran
                </h3>
                <p className="warga-ewallet-modal-sub">
                  Pilih tujuan e-wallet untuk menerima saldo.
                </p>

                {/* Pilihan E-Wallet (2x2 Grid dengan Logo Asli) */}
                <label
                  className="form-label"
                  style={{
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    color: "#1e293b",
                    marginBottom: "8px",
                    display: "block",
                  }}
                >
                  Pilih e-wallet
                </label>
                <div className="warga-ewallet-grid">
                  {EWALLET_OPTIONS.map((wallet) => {
                    const isSelected = selectedEwallet === wallet.id;
                    const LogoComp = wallet.LogoComponent;
                    return (
                      <div
                        key={wallet.id}
                        className={`warga-ewallet-option ${isSelected ? "selected" : ""}`}
                        onClick={() => handleSelectEwallet(wallet.id)}
                      >
                        <div className="warga-ewallet-opt-left">
                          <LogoComp size={34} />
                          <span className="warga-ewallet-opt-name">
                            {wallet.name}
                          </span>
                        </div>

                        <div className="warga-ewallet-radio">
                          {isSelected && (
                            <div className="warga-ewallet-radio-inner"></div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Reward Pilihan Summary Box */}
                <div className="warga-ewallet-summary-box">
                  <p className="warga-ewallet-sum-label">Reward pilihan</p>
                  <h4 className="warga-ewallet-sum-title">
                    {selectedRewardPkg.title}
                  </h4>
                  <p className="warga-ewallet-sum-hint">
                    Klik salah satu e-wallet di atas untuk mengisi data penerima
                  </p>

                  <div className="warga-ewallet-divider"></div>

                  <div className="warga-ewallet-sum-row">
                    <span className="label">Poin digunakan</span>
                    <span className="val green">
                      -{selectedRewardPkg.points}
                    </span>
                  </div>
                  <div className="warga-ewallet-sum-row">
                    <span className="label">Sisa saldo</span>
                    <span className="val">
                      {(points - selectedRewardPkg.points).toLocaleString(
                        "id-ID",
                      )}{" "}
                      poin
                    </span>
                  </div>
                </div>

                {/* Notice / Disclaimer */}
                <p className="warga-ewallet-notice">
                  Penukaran tidak dapat dibatalkan. Pastikan nomor e-wallet pada
                  akunmu aktif dan sesuai dengan layanan yang dipilih.
                </p>

                {/* Action Buttons */}
                <div className="warga-ewallet-modal-actions">
                  <button
                    type="button"
                    className="warga-ewallet-btn-cancel"
                    onClick={() => {
                      setShowTukarModal(false);
                      setSelectedEwallet(null);
                      setSelectedRewardPkg(null);
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    className="warga-ewallet-btn-confirm"
                    disabled={!selectedEwallet}
                    onClick={() => setModalStep("fill-form")}
                  >
                    Lanjutkan &rarr;
                  </button>
                </div>
              </>
            )}

            {/* STEP 2: FORMULIR PENUKARAN E-WALLET (NOMOR & ATAS NAMA) */}
            {modalStep === "fill-form" && (
              <>
                <div className="warga-ewallet-form-top">
                  <button
                    type="button"
                    className="warga-ewallet-back-link"
                    onClick={() => setModalStep("select-ewallet")}
                  >
                    &larr; Ganti E-Wallet
                  </button>
                  <div className="warga-ewallet-active-chip">
                    {(() => {
                      const opt = EWALLET_OPTIONS.find(
                        (w) => w.id === selectedEwallet,
                      );
                      if (opt) {
                        const Logo = opt.LogoComponent;
                        return <Logo size={22} />;
                      }
                      return null;
                    })()}
                    <span>Saldo {selectedEwallet}</span>
                  </div>
                </div>

                <h3 className="warga-ewallet-modal-title">
                  Formulir Penukaran E-Wallet
                </h3>
                <p className="warga-ewallet-modal-sub">
                  Lengkapi nomor akun dan nama pemilik untuk pengiriman saldo.
                </p>

                {/* Input: Nomor E-Wallet / Nomor HP */}
                <div className="warga-ewallet-input-group">
                  <label className="warga-ewallet-input-label">
                    Nomor Akun / HP {selectedEwallet}{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="tel"
                    className="warga-ewallet-input-field"
                    placeholder="Contoh: 081234567890"
                    value={ewalletPhone}
                    onChange={(e) =>
                      setEwalletPhone(e.target.value.replace(/[^\d+]/g, ""))
                    }
                    autoFocus
                  />
                  <div className="warga-ewallet-input-helper">
                    Nomor telepon yang terhubung dengan akun {selectedEwallet}{" "}
                    aktif Anda.
                  </div>
                </div>

                {/* Input: Atas Nama Pemilik Akun */}
                <div className="warga-ewallet-input-group">
                  <label className="warga-ewallet-input-label">
                    Atas Nama Pemilik Akun{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="warga-ewallet-input-field"
                    placeholder="Nama lengkap sesuai akun e-wallet"
                    value={ewalletAccountName}
                    onChange={(e) => setEwalletAccountName(e.target.value)}
                  />
                  <div className="warga-ewallet-input-helper">
                    Harus persis sama dengan nama di aplikasi {selectedEwallet}{" "}
                    agar transfer sukses.
                  </div>
                </div>

                {/* Input: Catatan Tambahan (Opsional) */}
                <div className="warga-ewallet-input-group">
                  <label className="warga-ewallet-input-label">
                    Catatan Tambahan{" "}
                    <span style={{ color: "#94a3b8", fontWeight: 400 }}>
                      (Opsional)
                    </span>
                  </label>
                  <input
                    type="text"
                    className="warga-ewallet-input-field"
                    placeholder="Contoh: Nomor utama WhatsApp"
                    value={ewalletNotes}
                    onChange={(e) => setEwalletNotes(e.target.value)}
                  />
                </div>

                {/* Ringkasan Konfirmasi */}
                <div className="warga-ewallet-summary-box">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "8px",
                    }}
                  >
                    <span className="warga-ewallet-sum-label">
                      Rincian Pengiriman
                    </span>
                    <strong style={{ fontSize: "0.88rem", color: "#15803d" }}>
                      {selectedRewardPkg.title}
                    </strong>
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#475569",
                      lineHeight: 1.45,
                    }}
                  >
                    <div>
                      <strong>Tujuan:</strong> {selectedEwallet} &bull;{" "}
                      {ewalletPhone || "Belum diisi"}
                    </div>
                    <div>
                      <strong>Penerima:</strong> a.n.{" "}
                      {ewalletAccountName || "Belum diisi"}
                    </div>
                  </div>

                  <div className="warga-ewallet-divider"></div>

                  <div className="warga-ewallet-sum-row">
                    <span className="label">Poin digunakan</span>
                    <span className="val green">
                      -{selectedRewardPkg.points}
                    </span>
                  </div>
                  <div className="warga-ewallet-sum-row">
                    <span className="label">Sisa saldo</span>
                    <span className="val">
                      {(points - selectedRewardPkg.points).toLocaleString(
                        "id-ID",
                      )}{" "}
                      poin
                    </span>
                  </div>
                </div>

                {/* Notice */}
                <p className="warga-ewallet-notice">
                  Pastikan data nomor dan nama pemilik sudah benar sebelum
                  konfirmasi.
                </p>

                {/* Action Buttons */}
                <div className="warga-ewallet-modal-actions">
                  <button
                    type="button"
                    className="warga-ewallet-btn-cancel"
                    onClick={() => setModalStep("select-ewallet")}
                  >
                    &larr; Kembali
                  </button>
                  <button
                    type="button"
                    className="warga-ewallet-btn-confirm"
                    disabled={
                      !ewalletPhone.trim() ||
                      !ewalletAccountName.trim() ||
                      isRedeeming
                    }
                    onClick={handleConfirmTukar}
                  >
                    {isRedeeming ? "Memproses..." : "Konfirmasi & Tukar"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Laporan Warga Modal */}
      <LaporanWargaModal
        isOpen={showLaporanModal}
        onClose={() => setShowLaporanModal(false)}
        targetTps={selectedTps}
        currentUser={activeUser}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="warga-toast-notification">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
