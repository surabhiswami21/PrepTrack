import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, resendOtpCode, verifyOtpCode } from "../services/authService";
import { getApiErrorMessage } from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [step, setStep] = useState("REGISTER"); // REGISTER | VERIFY
    const [formData, setFormData] = useState({ name: "", email: "", password: "", inviteCode: "" });
    const [otp, setOtp] = useState("");
    const [devOtp, setDevOtp] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setInfo("");
        setLoading(true);

        try {
            const { data } = await registerUser(formData);
            setInfo(data.message || "Verification OTP sent. Please verify your email.");
            setDevOtp(data.devOtp || "");
            setStep("VERIFY");
        } catch (err) {
            setError(getApiErrorMessage(err, "Registration failed. Please check your email and details."));
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        setInfo("");
        setLoading(true);

        try {
            await verifyOtpCode({ email: formData.email, otp });
            navigate("/");
        } catch (err) {
            setError(getApiErrorMessage(err, "Invalid or expired OTP code."));
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError("");
        setInfo("");
        setLoading(true);
        try {
            const { data } = await resendOtpCode(formData.email);
            setInfo(data.message || "New OTP generated.");
            setDevOtp(data.devOtp || "");
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to resend OTP."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <span className="brand-mark">P</span>
                    <strong style={{ fontSize: "19px", fontWeight: 800 }}>PrepTrack</strong>
                </div>

                {step === "REGISTER" ? (
                    <>
                        <h1>Create your account</h1>
                        <p className="auth-subtitle">Email verification is required so only real email owners can sign in.</p>

                        {error && (
                            <div className="alert-banner error" role="alert">
                                <span>{error}</span>
                            </div>
                        )}

                        <form className="auth-form" onSubmit={handleRegister}>
                            <div className="field-group">
                                <label htmlFor="reg-name">Full name</label>
                                <input
                                    id="reg-name"
                                    className="saas-input"
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="field-group">
                                <label htmlFor="reg-email">Real email address</label>
                                <input
                                    id="reg-email"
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
                                <label htmlFor="reg-password">Password (min 6 characters)</label>
                                <div className="password-wrap">
                                    <input
                                        id="reg-password"
                                        className="saas-input"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Create a strong password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        minLength={6}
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

                            <div className="field-group">
                                <label htmlFor="reg-invite">Invite Code (if required)</label>
                                <input
                                    id="reg-invite"
                                    className="saas-input"
                                    type="text"
                                    name="inviteCode"
                                    placeholder="Optional unless restricted by admin"
                                    value={formData.inviteCode}
                                    onChange={handleChange}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn-primary"
                                style={{ width: "100%", justifyContent: "center", padding: "12px" }}
                                disabled={loading}
                            >
                                {loading ? "Validating & Sending OTP..." : "Register & Verify Email"}
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <h1>Verify your email</h1>
                        <p className="auth-subtitle">
                            Enter the 6-digit verification code for <strong>{formData.email}</strong>.
                        </p>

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
                            <div className="alert-banner success" style={{ background: "var(--tint-purple)", color: "var(--primary)", borderColor: "rgba(114,93,247,0.3)" }}>
                                <span>Local Dev OTP: <strong>{devOtp}</strong> (Configure RESEND_API_KEY to send real emails)</span>
                            </div>
                        )}

                        <form className="auth-form" onSubmit={handleVerifyOtp}>
                            <div className="field-group">
                                <label htmlFor="reg-otp">6-Digit OTP Code</label>
                                <input
                                    id="reg-otp"
                                    className="saas-input"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    placeholder="Enter 6-digit OTP"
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
                                {loading ? "Verifying..." : "Verify & Continue"}
                            </button>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" }}>
                                <button type="button" className="btn-outline btn-sm" onClick={() => setStep("REGISTER")}>
                                    ← Change Email
                                </button>
                                <button type="button" className="btn-edit-soft" onClick={handleResend} disabled={loading}>
                                    Resend OTP
                                </button>
                            </div>
                        </form>
                    </>
                )}

                <p className="auth-footer">
                    Already verified? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
