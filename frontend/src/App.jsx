import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthForm } from "./components/AuthForm";
import { VerifyOtp } from "./components/VerifyOtp";
import { Dashboard } from "./components/Dashboard";
import { Sun, Moon, Shield } from "lucide-react";

const AppContent = () => {
  const { user, loading, theme, toggleTheme } = useAuth();
  const [verifyEmailAddress, setVerifyEmailAddress] = useState(() => {
    return localStorage.getItem("verifyEmailAddress") || "";
  });
  const [toasts, setToasts] = useState([]);

  // Toast Notification System helper
  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  if (loading) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--bg-primary)"
      }}>
        <div style={{
          width: "48px",
          height: "48px",
          border: "4px solid var(--accent-light)",
          borderTopColor: "var(--accent)",
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }} />
        <p style={{ marginTop: "16px", color: "var(--text-secondary)", fontWeight: "500" }}>
          Securing Session...
        </p>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <>
      {/* Background Graphic elements */}
      <div className="saas-bg-container">
        <div className="glow-blob blob-1" />
        <div className="glow-blob blob-2" />
        <div className="glow-blob blob-3" />
        <div className="glow-blob blob-4" />
      </div>

      {/* Top Navbar */}
      <header className="app-header">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              background: "var(--accent)",
              color: "#fff",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Shield size={20} />
          </div>
          <span style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
            ShieldAuth
          </span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          style={{
            background: "var(--glass-bg)",
            border: "1px solid var(--glass-border)",
            padding: "10px",
            borderRadius: "10px",
            cursor: "pointer",
            color: "var(--text-primary)",
            display: "flex",
            alignItems: "center",
            boxShadow: "var(--shadow)"
          }}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* Main Body */}
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          zIndex: 5
        }}
      >
        {user ? (
          <Dashboard showToast={showToast} />
        ) : verifyEmailAddress ? (
          <VerifyOtp
            email={verifyEmailAddress}
            onVerifySuccess={() => {
              setVerifyEmailAddress("");
              localStorage.removeItem("verifyEmailAddress");
              localStorage.removeItem(`otp_expiry_${verifyEmailAddress}`);
            }}
            onBack={() => {
              setVerifyEmailAddress("");
              localStorage.removeItem("verifyEmailAddress");
            }}
            showToast={showToast}
          />
        ) : (
          <AuthForm
            onRegisterSuccess={(email) => {
              setVerifyEmailAddress(email);
              localStorage.setItem("verifyEmailAddress", email);
            }}
            showToast={showToast}
          />
        )}
      </main>

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          padding: "20px",
          fontSize: "13px",
          color: "var(--text-secondary)",
          zIndex: 5
        }}
      >
        © 2026 ShieldAuth Security. All rights reserved.
      </footer>

      {/* Toast Alerts System */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
