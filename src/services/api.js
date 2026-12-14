import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8081";

const api = axios.create({
    baseURL: rawBaseUrl.replace(/\/+$/, ""),
});

export const getApiErrorMessage = (error, fallback = "Request failed.") => {
    const data = error?.response?.data;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object" && data.message) return data.message;

    const status = error?.response?.status;
    if (status === 401) return "Session expired. Please login again.";
    if (status === 403) return "Access denied. Please check authentication/authorization.";
    if (status === 404) return "Requested API/data was not found.";
    if (status >= 500) return "Server error. Check backend.";
    if (!error?.response) return "Cannot reach backend server. Make sure backend is running on port 8081.";

    return fallback;
};

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("jwtToken");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const url = error?.config?.url || "";
        const isAuthEndpoint = url.includes("/api/auth/login") || url.includes("/api/auth/register");

        if (error.response?.status === 401 && !isAuthEndpoint) {
            localStorage.removeItem("jwtToken");
            localStorage.removeItem("user");

            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;
