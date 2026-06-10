import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { User, Mail, ShieldCheck, Laptop, RefreshCw, LogOut, Trash2 } from "lucide-react";
import { getFriendlyErrorMessage } from "../api";

export const Dashboard = ({ showToast }) => {
  const { user, logout, logoutAll, refreshAccessToken } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAccessToken();
      showToast("Access token rotated successfully (Refresh Token Rotation)!", "success");
    } catch (err) {
      const errorMessage = getFriendlyErrorMessage(err);
      showToast(errorMessage, "error");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast("Logged out of this device.", "success");
    } catch (err) {
      const errorMessage = getFriendlyErrorMessage(err);
      showToast(errorMessage, "error");
    }
  };

  const handleLogoutAll = async () => {
    if (window.confirm("Are you sure you want to log out of ALL devices globally?")) {
      try {
        await logoutAll();
        showToast("Logged out of all devices successfully.", "success");
      } catch (err) {
        const errorMessage = getFriendlyErrorMessage(err);
        showToast(errorMessage, "error");
      }
    }
  };

  // Extract human-readable device details from the browser userAgent
  const getDeviceDetails = () => {
    const ua = navigator.userAgent;
    let browser = "Unknown Browser";
    let os = "Unknown OS";

    if (ua.indexOf("Firefox") > -1) browser = "Mozilla Firefox";
    else if (ua.indexOf("Chrome") > -1) browser = "Google Chrome";
    else if (ua.indexOf("Safari") > -1) browser = "Apple Safari";
    else if (ua.indexOf("Edge") > -1) browser = "Microsoft Edge";

    if (ua.indexOf("Windows") > -1) os = "Windows OS";
    else if (ua.indexOf("Macintosh") > -1) os = "macOS";
    else if (ua.indexOf("Linux") > -1) os = "Linux OS";
    else if (ua.indexOf("Android") > -1) os = "Android Mobile";
    else if (ua.indexOf("iPhone") > -1) os = "iOS Mobile";

    return `${browser} on ${os}`;
  };

  return (
    <div className="glass-card dashboard-card">
      {/* Header Profile Section */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          borderBottom: "1px solid var(--border)",
          paddingBottom: "24px",
          marginBottom: "24px"
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            background: "var(--accent)",
            color: "#fff",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <User size={32} />
        </div>
        <div>
          <h2 style={{ fontSize: "22px", fontWeight: "700", color: "var(--text-primary)" }}>
            Welcome, {user?.username || "User"}
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
            <ShieldCheck size={16} style={{ color: "var(--success)" }} />
            <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--success)" }}>
              Account Verified
            </span>
          </div>
        </div>
      </div>

      {/* Account Info Details */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "30px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "600", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          User Details
        </h3>
        
        <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "var(--input-bg)", padding: "14px 18px", borderRadius: "10px", border: "1px solid var(--border)" }}>
          <Mail size={18} style={{ color: "var(--text-secondary)" }} />
          <div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "500" }}>Email Address</div>
            <div style={{ fontSize: "15px", fontWeight: "600", color: "var(--text-primary)", wordBreak: "break-all" }}>{user?.email}</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "var(--input-bg)", padding: "14px 18px", borderRadius: "10px", border: "1px solid var(--border)" }}>
          <Laptop size={18} style={{ color: "var(--text-secondary)" }} />
          <div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "500" }}>Current Device / Browser</div>
            <div style={{ fontSize: "15px", fontWeight: "600", color: "var(--text-primary)" }}>{getDeviceDetails()}</div>
          </div>
        </div>
      </div>

      {/* Action Operations Controls */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "600", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>
          Security Control Panel
        </h3>

        <button onClick={handleRefresh} disabled={refreshing} className="btn-secondary" style={{ justifyContent: "flex-start", padding: "14px 20px" }}>
          <RefreshCw size={18} style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }} />
          <span>Rotate Access Token (Refresh Token Rotation)</span>
        </button>

        <button onClick={handleLogout} className="btn-secondary" style={{ justifyContent: "flex-start", padding: "14px 20px", color: "var(--error)", borderColor: "rgba(239, 68, 68, 0.15)" }}>
          <LogOut size={18} />
          <span>Logout Current Session</span>
        </button>

        <button onClick={handleLogoutAll} className="btn-secondary" style={{ justifyContent: "flex-start", padding: "14px 20px", color: "#ffffff", backgroundColor: "var(--error-bg)", borderColor: "transparent" }}>
          <Trash2 size={18} />
          <span>Logout All Devices Globally</span>
        </button>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
