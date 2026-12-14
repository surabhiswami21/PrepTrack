import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, resendOtpCode, verifyOtpCode } from "../services/authService";
import { getApiErrorMessage } from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [needsOtp, setNeedsOtp] = useState(false);
    const [otp, setOtp] = useState("");
    const [devOtp, setDevOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setInfo("");
        setLoading(true);

        try {
            await loginUser(formData);
            navigate("/");
        } catch (err) {
            const msg = getApiErrorMessage(err, "Invalid email or password.");
            setError(msg);
            if (err?.response?.status === 403 && msg.toLowerCase().includes("not verified")) {
                setNeedsOtp(true);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await verifyOtpCode({ email: formData.email, otp });
            navigate("/");
        } catch (err) {
            setError(getApiErrorMessage(err, "Invalid or expired OTP."));
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setError("");
        setInfo("");
        setLoading(true);
        try {
            const { data } = await resendOtpCode(formData.email);
            setInfo(data.message || "OTP sent.");
            setDevOtp(data.devOtp || "");
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to resend OTP."));
        } finally {
            setLoading(false);
        }
    };

    const fillDemoAccount = () => {
        setFormData({ email: "demo@preptrack.in", password: "PrepTrack@2026" });
        setError("");
        setNeedsOtp(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <span className="brand-mark">P</span>
                    <strong style={{ fontSize: "19px", fontWeight: 800 }}>PrepTrack</strong>
                </div>

                <h1>Welcome back</h1>
                <p className="auth-subtitle">Sign in with your verified account to track your placement preparation.</p>

                {error && (
                    <div className="alert-banner error" role="alert">
                        <span>{error}</span>
                    </div>
                )}

                {info && (
                    <div className="alert-banner success" role="status">
                        <span>{info}</span>
                    </div>
                )}

                {devOtp && (
                    <div className="alert-banner success" style={{ background: "var(--tint-purple)", color: "var(--primary)" }}>
                        <span>Local Dev OTP: <strong>{devOtp}</strong></span>
                    </div>
                )}

                {!needsOtp ? (
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="field-group">
                            <label htmlFor="login-email">Email address</label>
                            <input
                                id="login-email"
                                className="saas-input"
                                type="email"
                                name="email"
                                placeholder="you@gmail.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="field-group">
                            <label htmlFor="login-password">Password</label>
                            <div className="password-wrap">
                                <input
                                    id="login-password"
                                    className="saas-input"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            style={{ width: "100%", justifyContent: "center", padding: "12px" }}
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>

                        <button
                            type="button"
                            className="btn-outline"
                            style={{ width: "100%", justifyContent: "center" }}
                            onClick={fillDemoAccount}
                        >
                            Fill Verified Demo Account (demo@preptrack.in)
                        </button>
                    </form>
                ) : (
                    <form className="auth-form" onSubmit={handleVerifyOtp}>
                        <div className="field-group">
                            <label htmlFor="login-otp">Enter 6-Digit Email OTP</label>
                            <input
                                id="login-otp"
                                className="saas-input"
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                placeholder="6-digit OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn-primary"
                            style={{ width: "100%", justifyContent: "center", padding: "12px" }}
                            disabled={loading}
                        >
                            {loading ? "Verifying..." : "Verify OTP & Sign In"}
                        </button>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <button type="button" className="btn-outline btn-sm" onClick={() => setNeedsOtp(false)}>
                                ← Back to Login
                            </button>
                            <button type="button" className="btn-edit-soft" onClick={handleResendOtp} disabled={loading}>
                                Send New OTP
                            </button>
                        </div>
                    </form>
                )}

                <p className="auth-footer">
                    Don&apos;t have an account? <Link to="/register">Create verified account</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
