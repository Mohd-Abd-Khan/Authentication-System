import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { KeyRound, ArrowLeft, CheckCircle } from "lucide-react";

export const VerifyOtp = ({ email, onVerifySuccess, onBack, showToast }) => {
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);
  const { verifyEmail, resendOtp } = useAuth();
  
  const [timeLeft, setTimeLeft] = useState(() => {
    let expiryTime = localStorage.getItem(`otp_expiry_${email}`);
    if (!expiryTime) {
      const fallback = Date.now() + 5 * 60 * 1000;
      localStorage.setItem(`otp_expiry_${email}`, fallback.toString());
      expiryTime = fallback.toString();
    }
    const expiryTimestamp = parseInt(expiryTime, 10);
    const diff = expiryTimestamp - Date.now();
    return diff > 0 ? Math.floor(diff / 1000) : 0;
  });
  const [resending, setResending] = useState(false);
  const [timerKey, setTimerKey] = useState(0);

  useEffect(() => {
    let expiryTime = localStorage.getItem(`otp_expiry_${email}`);
    if (!expiryTime) {
      const fallback = Date.now() + 5 * 60 * 1000;
      localStorage.setItem(`otp_expiry_${email}`, fallback.toString());
      expiryTime = fallback.toString();
    }

    const expiryTimestamp = parseInt(expiryTime, 10);

    const calculateRemaining = () => {
      const diff = expiryTimestamp - Date.now();
      return diff > 0 ? Math.floor(diff / 1000) : 0;
    };

    const initialTime = calculateRemaining();

    if (initialTime > 0 && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }

    if (initialTime <= 0) {
      return;
    }

    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setTimeLeft(remaining);

      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [email, timerKey]);

  const handleChange = (element, index) => {
    const value = element.value;
    if (isNaN(value)) return; // Only allow numbers

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1); // Get last digit entered
    setOtp(newOtp);

    // Auto-focus next box if digit entered
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Move to previous input box on backspace
    if (e.key === "Backspace" && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    if (timeLeft === 0) return; // Disable paste if expired

    const pastedData = e.clipboardData.getData("text").trim();
    if (pastedData.length !== 6 || isNaN(pastedData)) {
      showToast("Please paste a 6-digit numeric OTP code", "error");
      return;
    }

    const newOtp = pastedData.split("");
    setOtp(newOtp);
    inputRefs.current[5].focus(); // Focus last box after pasting
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const data = await resendOtp(email);
      showToast("OTP resent successfully! Please check your email.", "success");
      setOtp(new Array(6).fill(""));

      let newExpiry;
      if (data?.otp?.expiresAt) {
        newExpiry = new Date(data.otp.expiresAt).getTime();
      } else {
        newExpiry = Date.now() + 5 * 60 * 1000;
      }
      localStorage.setItem(`otp_expiry_${email}`, newExpiry.toString());
      setTimerKey((prev) => prev + 1);
    } catch (error) {
      console.error("Resend OTP request error:", error);
      let errorMessage = "Failed to resend OTP. Please try again.";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      showToast(errorMessage, "error");
    } finally {
      setResending(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (timeLeft === 0) {
      showToast("OTP has expired. Please click 'Resend OTP' to get a new code.", "error");
      return;
    }

    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      showToast("Please enter all 6 digits of the OTP code", "error");
      return;
    }

    setLoading(true);

    try {
      await verifyEmail(email, otpCode);
      showToast("Email verified successfully! You can now log in.", "success");
      if (onVerifySuccess) {
        onVerifySuccess();
      }
    } catch (error) {
      console.error("OTP verification request error details:", error);
      let errorMessage = "Invalid or expired OTP. Please try again.";
      
      if (!error.response) {
        errorMessage = "Network Error: Cannot connect to the server. Make sure your backend server is running on port 8000.";
      } else if (error.response.data && typeof error.response.data === "string") {
        errorMessage = `Server Error (${error.response.status}): The server returned an invalid response page.`;
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <button
        type="button"
        onClick={onBack}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "var(--text-secondary)",
          fontSize: "14px",
          fontWeight: "500",
          marginBottom: "24px"
        }}
      >
        <ArrowLeft size={16} /> Back to Sign In
      </button>

      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <div
          style={{
            width: "56px",
            height: "56px",
            background: "var(--accent-light)",
            color: "var(--accent)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px auto"
          }}
        >
          <KeyRound size={28} />
        </div>
        <h2 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "8px" }}>
          Verify Your Email
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
          We've sent a 6-digit OTP code to <br />
          <strong style={{ color: "var(--text-primary)" }}>{email}</strong>.
          It is valid for 5 minutes.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="otp-container" onPaste={handlePaste}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputRefs.current[idx] = el)}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              disabled={timeLeft === 0 || loading}
              style={{
                cursor: timeLeft === 0 ? "not-allowed" : "text",
                opacity: timeLeft === 0 ? 0.6 : 1
              }}
              className="input-otp-box"
            />
          ))}
        </div>

        {/* Live Countdown & Resend Section */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
          fontSize: "14px"
        }}>
          {timeLeft > 0 ? (
            <span style={{ color: "var(--text-secondary)" }}>
              Time remaining: <strong style={{ color: "var(--accent)" }}>{formatTime(timeLeft)}</strong>
            </span>
          ) : (
            <span style={{ color: "var(--error)", fontWeight: "600" }}>
              OTP Expired
            </span>
          )}

          <button
            type="button"
            onClick={handleResend}
            disabled={timeLeft > 0 || resending}
            style={{
              background: "none",
              border: "none",
              cursor: timeLeft > 0 || resending ? "not-allowed" : "pointer",
              color: timeLeft > 0 || resending ? "var(--text-secondary)" : "var(--accent)",
              fontWeight: "600",
              textDecoration: timeLeft > 0 || resending ? "none" : "underline",
              opacity: timeLeft > 0 || resending ? 0.5 : 1,
              transition: "opacity 0.2s"
            }}
          >
            {resending ? "Resending..." : "Resend OTP"}
          </button>
        </div>

        <button type="submit" className="btn-primary" disabled={loading || timeLeft === 0}>
          {loading ? (
            <div className="spinner" />
          ) : (
            <>
              <CheckCircle size={18} /> Verify & Activate
            </>
          )}
        </button>
      </form>

      <style>{`
        .input-otp-box:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-light);
        }
        .spinner {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
