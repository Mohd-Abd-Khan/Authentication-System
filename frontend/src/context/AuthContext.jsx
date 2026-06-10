/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */
import { createContext, useContext, useState, useEffect } from "react";
import api, { setAccessToken } from "../api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  // Apply theme class to document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Try to restore session on initialization
  const checkAuth = async () => {
    try {
      // 1. Try to refresh the access token using the refresh cookie
      const refreshResponse = await api.get("/refresh-token");
      const token = refreshResponse.data.accessToken;
      setAccessToken(token);

      // 2. Fetch the user profile using the new access token
      const profileResponse = await api.get("/get-me");
      setUser(profileResponse.data.user);
    } catch {
      // No active session or expired
      setUser(null);
      setAccessToken("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();

    // Listen for custom event from Axios interceptor if refresh token fails
    const handleAuthExpired = () => {
      setUser(null);
      setAccessToken("");
    };

    window.addEventListener("auth-expired", handleAuthExpired);
    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/login", { email, password });
    const { user, accessToken } = response.data;
    setAccessToken(accessToken);
    setUser(user);
    return response.data;
  };

  const register = async (username, email, password) => {
    const response = await api.post("/register", { username, email, password });
    return response.data;
  };

  const verifyEmail = async (email, otp) => {
    const response = await api.post("/verify-email", { email, otp });
    return response.data;
  };

  const resendOtp = async (email) => {
    const response = await api.post("/resend-otp", { email });
    return response.data;
  };

  const logout = async () => {
    try {
      await api.get("/logout");
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      setAccessToken("");
      setUser(null);
    }
  };

  const logoutAll = async () => {
    try {
      await api.get("/logout-all");
    } catch (err) {
      console.error("Logout all request failed:", err);
    } finally {
      setAccessToken("");
      setUser(null);
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const refreshAccessToken = async () => {
    const refreshResponse = await api.get("/refresh-token");
    const token = refreshResponse.data.accessToken;
    setAccessToken(token);
    return token;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        theme,
        toggleTheme,
        login,
        register,
        verifyEmail,
        resendOtp,
        logout,
        logoutAll,
        refreshAccessToken,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
