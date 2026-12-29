import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send reset link.");
      }

      setMessage(
        data.message ||
          "If an account exists with this email, a reset link has been sent.",
      );
      setEmail("");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      {/* Left branding panel */}
      <section className="forgot-brand-panel">
        <div className="forgot-brand-header">
          <div className="forgot-brand-logo">
            <svg viewBox="0 0 54 54" aria-hidden="true">
              <path
                d="M16 29c13-1 22-8 24-20-13 1-22 8-24 20Zm0 0c0 11 6 18 17 19"
                fill="none"
                stroke="white"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span>Skill Exchanger</span>
        </div>

        <div className="forgot-brand-content">
          <h1>
            Learn together.
            <br />
            Grow together.
          </h1>
          <p>Share what you know. Discover what you can learn.</p>

          <div className="forgot-illustration">
            <div className="forgot-person person-one">
              <div className="person-hair"></div>
              <div className="person-face"></div>
              <div className="person-body"></div>
            </div>

            <div className="exchange-label">EXCHANGE</div>

            <div className="exchange-arrow">
              <span></span>
            </div>

            <div className="forgot-person person-two">
              <div className="person-hair"></div>
              <div className="person-face"></div>
              <div className="person-body"></div>
            </div>
          </div>
        </div>

        <p className="forgot-brand-footer">
          A community built on curiosity and collaboration.
        </p>
      </section>

      {/* Right authentication card */}
      <section className="forgot-card">
        <div className="forgot-card-content">
          <h2>Reset your password</h2>
          <p className="forgot-description">
            Enter your registered email and we’ll send you a reset link.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="forgot-form-group">
              <label htmlFor="forgot-email">Email address</label>
              <input
                id="forgot-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <p className="forgot-hint">
              Check your inbox and spam folder for the reset email.
            </p>

            {error && <p className="forgot-error">{error}</p>}
            {message && <p className="forgot-success">{message}</p>}

            <button
              type="submit"
              className="forgot-submit-btn"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="forgot-divider">
            <span></span>
            <p>or</p>
            <span></span>
          </div>

          <button
            type="button"
            className="forgot-google-btn"
            onClick={() => {
              window.location.href = "/signin";
            }}
          >
            <span className="forgot-google-icon">G</span>
            Continue with Google
          </button>

          <p className="forgot-back-link">
            Remember your password? <Link to="/signin">Back to sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default ForgotPassword;
