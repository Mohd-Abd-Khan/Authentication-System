import axios from "axios";

let accessToken = "";

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => {
  return accessToken;
};

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/auth";

const api = axios.create({
  baseURL,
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
        const response = await axios.get(`${baseURL}/refresh-token`, {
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

export const getFriendlyErrorMessage = (error) => {
  console.error("API Error encountered:", {
    message: error.message,
    code: error.code,
    status: error.response?.status,
    url: error.config?.url,
    data: error.response?.data
  });

  if (!error.response) {
    return "Connection Failed: The backend server appears to be offline or unreachable. Please verify that your API server is running on port 8000 and that CORS is configured correctly.";
  }

  const { status, data } = error.response;

  if (status === 404) {
    return `API Endpoint Not Found (404): The requested URL was not found on the server.`;
  }

  if (status === 403) {
    return "Access Denied (403): You do not have permission to perform this action.";
  }

  if (status >= 500) {
    return `Internal Server Error (${status}): The server encountered an error. Please contact the administrator.`;
  }

  if (data && typeof data === "object") {
    if (data.message) return data.message;
    if (data.errors?.[0]?.message) return data.errors[0].message;
  }

  return `Request Failed (${status}): ${error.message}`;
};

export default api;
