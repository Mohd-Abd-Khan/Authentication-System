import axios from "axios";

let accessToken = "";

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => {
  return accessToken;
};

const api = axios.create({
  baseURL: "http://localhost:8000/api/auth",
  withCredentials: true, // Crucial to send and receive HttpOnly cookies
});

// Inject access token header into requests
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses to handle auto-refreshing on 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 (expired access token) and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Do not try to refresh on login or refresh endpoints to prevent infinite loops
      if (originalRequest.url === "/login" || originalRequest.url === "/refresh-token") {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        // Request a new access token
        const response = await axios.get("http://localhost:8000/api/auth/refresh-token", {
          withCredentials: true,
        });

        const newAccessToken = response.data.accessToken;
        setAccessToken(newAccessToken);

        // Update authorization header and retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // If refresh fails, clear token and notify the UI
        setAccessToken("");
        window.dispatchEvent(new Event("auth-expired"));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
