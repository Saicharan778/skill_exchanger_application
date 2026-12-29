import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../services/api";
import "./ResetPassword.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.notice || "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!/^\d{6}$/.test(otp)) return setError("Enter the 6-digit verification code.");
    if (newPassword.length < 8 || newPassword.length > 72) return setError("Password must contain between 8 and 72 characters.");
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");

    try {
      setLoading(true);
      const data = await authApi.resetPassword({ email: email.trim(), otp, newPassword });
      setMessage(data.message || "Password reset successfully. Please sign in.");
      setTimeout(() => navigate("/signin", { replace: true }), 1400);
    } catch (err) {
      setError(err.message || "Password reset failed. Request a new code if it has expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reset-page">
      <section className="reset-card">
        <div className="reset-brand-mark">SE</div>
        <h1>Set a new password</h1>
        <p className="reset-description">Enter the verification code sent to your email and choose a new password.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="reset-email">Email address</label>
          <input id="reset-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <label htmlFor="reset-otp">6-digit verification code</label>
          <input id="reset-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter OTP" required />
          <label htmlFor="new-password">New password</label>
          <div className="reset-password-wrap">
            <input id="new-password" type={showPassword ? "text" : "password"} minLength={8} maxLength={72} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 8 characters" required />
            <button type="button" onClick={() => setShowPassword((v) => !v)}>{showPassword ? "Hide" : "Show"}</button>
          </div>
          <label htmlFor="confirm-new-password">Confirm new password</label>
          <input id="confirm-new-password" type="password" minLength={8} maxLength={72} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter new password" required />
          {error && <p className="reset-error" role="alert">{error}</p>}
          {message && <p className="reset-success" role="status">{message}</p>}
          <button className="reset-submit" type="submit" disabled={loading}>{loading ? "Updating..." : "Reset Password"}</button>
        </form>
        <p className="reset-back"><Link to="/forgot-password">Request another code</Link> · <Link to="/signin">Back to sign in</Link></p>
      </section>
    </main>
  );
}
