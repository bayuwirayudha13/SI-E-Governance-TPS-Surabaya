import React, { useState, useEffect, useRef } from "react";
import { api, authService, API_BASE_URL } from "../api/client";
import "./WargaChat.css";
import { IconClock, IconMapPin, IconAlert, IconTrash, IconUser, IconMegaphone, IconCalendar, IconBot, IconSend } from './common/AppIcons';

export default function WargaChat() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wsStatus, setWsStatus] = useState("connecting");
  const [sending, setSending] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);

  const ws = useRef(null);
  const messagesEndRef = useRef(null);
  const pingIntervalRef = useRef(null);
  const currentUser = authService.getCurrentUser();

  // Load conversation and history
  useEffect(() => {
    const loadConversation = async () => {
      try {
        setLoading(true);
        setError(null);

        // Create or get conversation
        const convRes = await api.post("/api/chat/conversations", {});
        setConversation(convRes.data);

        // Load message history
        const msgsRes = await api.get(
          `/api/chat/conversations/${convRes.data.id}/messages?skip=0&limit=50`,
        );
        setMessages(msgsRes.data || []);
      } catch (err) {
        console.error("Load conversation error:", err);
        if (err.response?.status === 401) {
          setError("Sesi login telah berakhir. Silakan login ulang.");
        } else {
          setError(err.response?.data?.detail || "Gagal memuat percakapan");
        }
      } finally {
        setLoading(false);
      }
    };

    loadConversation();
  }, []);

  // Connect WebSocket
  useEffect(() => {
    if (!conversation) return;
    let isMounted = true;
    let reconnectTimer = null;
    let attempt = 0;

    const stopHeartbeat = () => {
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }
    };

    const startHeartbeat = () => {
      stopHeartbeat();
      pingIntervalRef.current = setInterval(() => {
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          try {
            ws.current.send(JSON.stringify({ type: "ping" }));
          } catch (e) {
            console.warn("Heartbeat error", e);
          }
        }
      }, 25000);
    };

    const connectWs = () => {
      if (!isMounted) return;
      const token = authService.getToken();
      if (!token) {
        setError("Sesi login telah berakhir. Silakan login ulang.");
        setWsStatus("disconnected");
        return;
      }

      setWsStatus("connecting");

      // Gunakan origin halaman saat ini untuk WebSocket jika API_BASE_URL lokal
      let wsBaseUrl;
      try {
        const parsed = new URL(API_BASE_URL, window.location.href);
        const protocol = parsed.protocol === "https:" ? "wss:" : "ws:";
        wsBaseUrl = `${protocol}//${parsed.host}`;
      } catch {
        wsBaseUrl = window.location.origin.replace(/^http/i, "ws");
      }

      const wsUrl = `${wsBaseUrl}/ws/chat/${conversation.id}?token=${encodeURIComponent(token)}`;

      try {
        if (ws.current) {
          ws.current.onopen = null;
          ws.current.onclose = null;
          ws.current.onerror = null;
          ws.current.onmessage = null;
          ws.current.close();
        }

        const socket = new WebSocket(wsUrl);
        ws.current = socket;

        socket.onopen = () => {
          if (!isMounted) return;
          console.log("Warga WebSocket connected");
          attempt = 0;
          setConnectionAttempts(0);
          setWsStatus("connected");
          setError(null);
          startHeartbeat();
        };

        socket.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data = JSON.parse(event.data);

            if (data.type === "pong") {
              return;
            }

            if (data.type === "message") {
              setMessages((prev) => {
                if (prev.find((m) => m.id === data.data.id)) return prev;
                return [...prev, data.data];
              });
            } else if (data.type === "error") {
              console.error("WebSocket error message:", data.message);
              setError(data.message);
            }
          } catch (err) {
            console.error("Parse WS message error:", err);
          }
        };

        socket.onerror = (err) => {
          if (!isMounted) return;
          console.warn("Warga WebSocket error event", err);
        };

        socket.onclose = (event) => {
          if (!isMounted) return;
          stopHeartbeat();
          console.log("Warga WebSocket closed", event.code, event.reason);
          setWsStatus("disconnected");

          // Jangan reconnect jika ditolak karena auth
          if (event.code === 1008) {
            setError(event.reason || "Akses chat ditolak. Silakan login ulang.");
            return;
          }

          attempt += 1;
          setConnectionAttempts(attempt);
          const delay = Math.min(1000 * Math.pow(1.5, attempt), 10000);
          reconnectTimer = setTimeout(() => {
            if (isMounted) connectWs();
          }, delay);
        };
      } catch (err) {
        if (!isMounted) return;
        console.error("WebSocket create error:", err);
        setWsStatus("error");
        setError("Gagal membuat koneksi realtime. Percakapan tetap bisa menggunakan HTTP.");
      }
    };

    connectWs();

    // Listen for token refresh events
    const handleTokenRefresh = () => {
      console.log("Token refreshed, reconnecting Warga WebSocket...");
      attempt = 0;
      if (ws.current) {
        ws.current.close();
      }
      setTimeout(() => connectWs(), 100);
    };

    window.addEventListener("auth:refreshed", handleTokenRefresh);

    return () => {
      isMounted = false;
      stopHeartbeat();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      window.removeEventListener("auth:refreshed", handleTokenRefresh);
      if (ws.current) {
        ws.current.onclose = null;
        ws.current.close();
      }
    };
  }, [conversation?.id]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessageText = async (text) => {
    const cleanText = (text || "").trim();
    if (!cleanText || sending || !conversation) return;

    setSending(true);
    setError(null);

    // Coba kirim via WebSocket dulu jika terhubung
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      try {
        ws.current.send(
          JSON.stringify({
            type: "message",
            message: cleanText,
          })
        );
        setMessageText("");
        setSending(false);
        return;
      } catch (wsErr) {
        console.warn("Kirim WS gagal, beralih ke HTTP fallback", wsErr);
      }
    }

    // Fallback REST HTTP jika WS sedang terputus / reconnecting
    try {
      const res = await api.post(
        `/api/chat/conversations/${conversation.id}/messages`,
        { message: cleanText }
      );

      const newMsg = res.data?.message;
      const botReplies = res.data?.bot_replies || [];

      setMessages((prev) => {
        let updated = [...prev];
        if (newMsg && !updated.find((m) => m.id === newMsg.id)) {
          updated.push(newMsg);
        }
        botReplies.forEach((b) => {
          if (b && !updated.find((m) => m.id === b.id)) {
            updated.push(b);
          }
        });
        return updated;
      });

      setMessageText("");
    } catch (err) {
      console.error("Send message HTTP fallback error:", err);
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Gagal mengirim pesan"
      );
    } finally {
      setSending(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!messageText.trim()) {
      setError("Pesan tidak boleh kosong");
      return;
    }

    if (messageText.length > 2000) {
      setError("Pesan terlalu panjang (max 2000 karakter)");
      return;
    }

    sendMessageText(messageText);
  };

  if (loading) {
    return (
      <div className="warga-chat-container">
        <div className="warga-chat-loading">
          <div className="spinner"></div>
          <p>Memuat percakapan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="warga-chat-container">
      <div className="warga-chat-header">
        <div className="warga-chat-title">Live Chat Customer Service</div>
        <div className={`warga-chat-status ${wsStatus}`}>
          <span className={`status-dot ${wsStatus}`}></span>
          {wsStatus === "connected" && "Online"}
          {wsStatus === "connecting" && "Menghubungkan..."}
          {wsStatus === "disconnected" && "Terputus"}
          {wsStatus === "error" && "Error"}
        </div>
      </div>

      {error && (
        <div
          className="warga-chat-error"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          <span>{error}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {error.toLowerCase().includes("login") && (
              <a
                href="#auth"
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  padding: "4px 10px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  textDecoration: "none",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                Login Ulang
              </a>
            )}
            <button type="button" onClick={() => setError(null)}>
              ×
            </button>
          </div>
        </div>
      )}

      <div className="warga-chat-messages">
        {messages.length === 0 ? (
          <div className="warga-chat-empty">
            <div className="empty-icon"><IconMegaphone size={36} color="#94a3b8" /></div>
            <p>Belum ada pesan. Mulai percakapan dengan admin!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwnMessage = msg.sender_role === "warga";
            const senderName = isOwnMessage ? "Anda" : msg.sender_name;
            const time = new Date(msg.timestamp).toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            });

            const cleanMessage = typeof msg.message === "string" ? msg.message.replace(/🤖\s*/g, "") : msg.message;
            return (
              <div
                key={msg.id}
                className={`warga-message-bubble ${isOwnMessage ? "own" : "other"}`}
              >
                <div className="message-sender" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  {!isOwnMessage && <IconBot size={13} />}
                  <span>{senderName}</span>
                </div>
                <div className="message-text">{cleanMessage}</div>
                <div className="message-time">{time}</div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef}></div>
      </div>

      <form onSubmit={sendMessage} className="warga-chat-input-form">
        <div className="warga-chat-templates">
          <button
            type="button"
            onClick={() =>
              sendMessageText("Jadwal pengambilan sampah hari ini?")
            }
            className="template-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <IconCalendar size={14} /> Jadwal Hari Ini
          </button>
          <button
            type="button"
            onClick={() =>
              sendMessageText("Kapan petugas lewat di wilayah saya?")
            }
            className="template-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <IconMapPin size={14} /> Wilayah Saya
          </button>
          <button
            type="button"
            onClick={() => sendMessageText("Sampah belum diangkut 2 hari")}
            className="template-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <IconAlert size={14} /> Belum Diangkut
          </button>
          <button
            type="button"
            onClick={() =>
              sendMessageText("Ada sampah menumpuk di titik pengumpulan")
            }
            className="template-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <IconTrash size={14} /> Menumpuk
          </button>
          <button
            type="button"
            onClick={() =>
              sendMessageText("Ingin bicara langsung dengan petugas")
            }
            className="template-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <IconUser size={14} /> Bicara Petugas
          </button>
        </div>
        <div className="warga-chat-input-wrapper">
          <input
            type="text"
            className="warga-chat-input"
            placeholder="Ketik pesan..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            disabled={sending}
          />
          <button
            type="submit"
            className="warga-chat-send-btn"
            disabled={
              !messageText.trim() || sending
            }
          >
            {sending ? <IconClock size={16} /> : <IconSend size={16} />}
          </button>
        </div>
      </form>
    </div>
  );
}
