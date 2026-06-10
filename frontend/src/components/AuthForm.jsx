import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus } from "lucide-react";

export const AuthForm = ({ onRegisterSuccess, showToast }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      showToast("Email and password are required", "error");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showToast("Please enter a valid email address", "error");
      return false;
    }
    if (formData.password.length < 8) {
      showToast("Password must be at least 8 characters long", "error");
      return false;
    }
    if (!isLogin && !formData.username) {
      showToast("Username is required for registration", "error");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        showToast("Logged in successfully!", "success");
      } else {
        const data = await register(formData.username, formData.email, formData.password);
        showToast("Account registered! OTP sent to your email.", "success");
        if (data?.otp?.expiresAt) {
          localStorage.setItem(`otp_expiry_${formData.email}`, new Date(data.otp.expiresAt).getTime().toString());
        }
        if (onRegisterSuccess) {
          onRegisterSuccess(formData.email);
        }
      }
    } catch (error) {
      console.error("Auth request error details:", error);
      let errorMessage = "An error occurred. Please try again.";
      
      if (!error.response) {
        // No response was received (e.g., backend server is offline or CORS blocked)
        errorMessage = "Network Error: Cannot connect to the server. Make sure your backend server is running on port 8000.";
      } else if (error.response.data && typeof error.response.data === "string") {
        // Server crashed and returned HTML instead of structured JSON
        errorMessage = `Server Error (${error.response.status}): The server returned an invalid response page.`;
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response.data?.errors?.[0]?.message) {
        errorMessage = error.response.data.errors[0].message;
      }
      
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <div className="tabs-container">
        <button
          type="button"
          className={`tab-btn ${isLogin ? "active" : ""}`}
          onClick={() => setIsLogin(true)}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`tab-btn ${!isLogin ? "active" : ""}`}
          onClick={() => setIsLogin(false)}
        >
          Create Account
        </button>
      </div>

      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h2 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "8px" }}>
          {isLogin ? "Welcome Back" : "Get Started"}
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
          {isLogin ? "Sign in to access your dashboard" : "Register and verify your account"}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="input-group">
            <label className="input-label">Username</label>
            <div className="input-icon-wrapper">
              <User size={18} />
              <input
                type="text"
                name="username"
                className="input-field input-field-with-icon"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>
        )}

        <div className="input-group">
          <label className="input-label">Email Address</label>
          <div className="input-icon-wrapper">
            <Mail size={18} />
            <input
              type="email"
              name="email"
              className="input-field input-field-with-icon"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Password</label>
          <div className="input-icon-wrapper">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              className="input-field input-field-with-icon"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleInputChange}
              required
              style={{ paddingRight: "46px" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="password-toggle-btn"
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-secondary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                transition: "color 0.2s, background-color 0.2s",
                padding: "0"
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: "10px" }}>
          {loading ? (
            <div
              style={{
                width: "20px",
                height: "20px",
                border: "3px solid rgba(255,255,255,0.3)",
                borderTopColor: "#fff",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
          ) : isLogin ? (
            <>
              <LogIn size={18} /> Sign In
            </>
          ) : (
            <>
              <UserPlus size={18} /> Register Account
            </>
          )}
        </button>
      </form>
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .password-toggle-btn:hover {
          color: var(--text-primary) !important;
          background-color: var(--accent-light) !important;
        }
        .password-toggle-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: -2px;
        }
      `}</style>
    </div>
  );
};
