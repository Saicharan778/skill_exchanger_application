import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest, AUTH_ENDPOINTS } from "../services/api";
import "./ForgotPassword.css";
import "./ResetPassword.css";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || params.get("resetToken") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(""); setSuccess("");
    if (!token) return setError("The password reset link is missing its token. Please request a new link.");
    if (password.length < 8) return setError("Password must contain at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    try {
      const data = await apiRequest(AUTH_ENDPOINTS.resetPassword, {
        method: "POST", auth: false,
        body: JSON.stringify({ token, newPassword: password }),
      });
      setSuccess(data.message || "Your password has been reset successfully.");
      setTimeout(() => navigate("/signin", { replace: true }), 1200);
    } catch (err) {
      setError(err.message || "Unable to reset your password. The link may have expired.");
    } finally { setLoading(false); }
  };

  return (
    <div className="forgot-page">
      <section className="forgot-brand-panel">
        <div className="forgot-brand-header"><div className="forgot-brand-logo"><svg viewBox="0 0 54 54" aria-hidden="true"><path d="M16 29c13-1 22-8 24-20-13 1-22 8-24 20Zm0 0c0 11 6 18 17 19" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" /></svg></div><span>Skill Exchanger</span></div>
        <div className="forgot-brand-content"><h1>Learn together.<br />Grow together.</h1><p>Share what you know. Discover what you can learn.</p>
          <div className="forgot-illustration"><div className="forgot-person person-one"><div className="person-hair" /><div className="person-face" /><div className="person-body" /></div><div className="exchange-label">EXCHANGE</div><div className="exchange-arrow"><span /></div><div className="forgot-person person-two"><div className="person-hair" /><div className="person-face" /><div className="person-body" /></div></div>
        </div>
        <p className="forgot-brand-footer">A community built on curiosity and collaboration.</p>
      </section>
      <section className="forgot-card"><div className="forgot-card-content">
        <h2>Choose a new password</h2>
        <p className="forgot-description">Create a new password for your Skill Exchanger account.</p>
        <form onSubmit={handleSubmit}>
          <div className="forgot-form-group"><label htmlFor="new-password">New password</label><div className="reset-password-field"><input id="new-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter new password" autoComplete="new-password" minLength={8} required /><button type="button" onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button></div></div>
          <div className="forgot-form-group reset-confirm-group"><label htmlFor="confirm-new-password">Confirm new password</label><input id="confirm-new-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter new password" autoComplete="new-password" minLength={8} required /></div>
          {error && <p className="forgot-error" role="alert">{error}</p>}
          {success && <p className="forgot-success" role="status">{success}</p>}
          <button type="submit" className="forgot-submit-btn" disabled={loading}>{loading ? "Updating..." : "Reset Password"}</button>
        </form>
        <p className="forgot-back-link"><Link to="/signin">Back to sign in</Link></p>
      </div></section>
    </div>
  );
}
