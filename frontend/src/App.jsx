import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthForm } from "./components/AuthForm";
import { VerifyOtp } from "./components/VerifyOtp";
import { Dashboard } from "./components/Dashboard";
import { Sun, Moon, Shield, ExternalLink } from "lucide-react";

const GithubIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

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
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>ShieldAuth</h4>
            <p className="footer-desc">
              A modern authentication platform featuring JWT authentication, OTP verification, role-based access control, and secure user management.
            </p>
            <div className="tech-badges">
              <span className="tech-badge">React</span>
              <span className="tech-badge">Node.js</span>
              <span className="tech-badge">Express</span>
              <span className="tech-badge">MongoDB</span>
              <span className="tech-badge">JWT</span>
              <span className="tech-badge">REST API</span>
            </div>
          </div>

          <div className="footer-section">
            <h4>Developer</h4>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>Mohd Abdullah Khan</div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>Full Stack Developer</div>
          </div>

          <div className="footer-section">
            <h4>Links</h4>
            <ul className="footer-links">
              <li>
                <a href="https://github.com/Mohd-Abd-Khan" target="_blank" rel="noopener noreferrer">
                  <GithubIcon size={14} /> GitHub Profile
                </a>
              </li>
              <li>
                <a href="https://www.linkedin.com/in/mohd-abdullah-khan-18407537b/" target="_blank" rel="noopener noreferrer">
                  <LinkedinIcon size={14} /> LinkedIn Profile
                </a>
              </li>
              <li>
                <a href="https://github.com/Mohd-Abd-Khan/Authentication-System" target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={14} /> Source Code
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} -Mohd Abdullah Khan</div>
          <div style={{ color: "var(--text-secondary)", opacity: 0.8, fontSize: "11px" }}>Designed and Developed by MAK</div>
        </div>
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
