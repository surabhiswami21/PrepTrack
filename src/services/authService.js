import api from "./api";

const BASE_URL = "/api/auth";

export const registerUser = (userData) => {
    return api.post(`${BASE_URL}/register`, userData);
};

export const verifyOtpCode = async ({ email, otp }) => {
    const response = await api.post(`${BASE_URL}/verify-otp`, { email, otp });
    const { token, name, email: verifiedEmail } = response.data;

    if (token) {
        localStorage.setItem("jwtToken", token);
        localStorage.setItem(
            "user",
            JSON.stringify({
                name: name || "",
                email: verifiedEmail || email,
            })
        );
    }

    return response;
};

export const resendOtpCode = (email) => {
    return api.post(`${BASE_URL}/resend-otp`, { email });
};

export const loginUser = async (userData) => {
    const response = await api.post(`${BASE_URL}/login`, userData);
    const { token, name, email } = response.data;

    if (token) {
        localStorage.setItem("jwtToken", token);
    }

    localStorage.setItem(
        "user",
        JSON.stringify({
            name: name || "",
            email: email || userData.email,
        })
    );

    return response;
};

export const fetchCurrentUser = async () => {
    const response = await api.get(`${BASE_URL}/me`);
    localStorage.setItem("user", JSON.stringify(response.data));
    return response.data;
};

export const getStoredUser = () => {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};

export const logoutUser = () => {
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("user");
};

export const getToken = () => {
    return localStorage.getItem("jwtToken");
};

export const isLoggedIn = () => {
    return !!localStorage.getItem("jwtToken");
};
