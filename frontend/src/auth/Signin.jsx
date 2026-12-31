import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signInWithPopup } from "firebase/auth";
import { firebaseAuth, googleProvider } from "../firebase";
import "./Signin.css";

function Signin() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signIn, signInWithFirebase } = useAuth();
  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  // Email and password login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const loggedInUser = await signIn(formData.email.trim(), formData.password);

      navigate(String(loggedInUser?.role || "").toUpperCase() === "ADMIN" ? "/admin" : "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Firebase Google login
  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);

    try {
      // Open Google account selection popup through Firebase
      const result = await signInWithPopup(firebaseAuth, googleProvider);

      // Get Firebase ID token
      const idToken = await result.user.getIdToken();

      // Send Firebase ID token to your backend through AuthContext
      const loggedInUser = await signInWithFirebase(idToken);

      // Redirect after successful authentication
      navigate(String(loggedInUser?.role || "").toUpperCase() === "ADMIN" ? "/admin" : "/dashboard", { replace: true });
    } catch (err) {
      console.error("Firebase Google login error:", err);

      if (err.code === "auth/popup-closed-by-user") {
        setError("Google sign-in was cancelled. Please try again.");
      } else if (err.code === "auth/popup-blocked") {
        setError(
          "Google sign-in popup was blocked. Allow popups and try again.",
        );
      } else {
        setError(err.message || "Google login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signin-page">
      <section className="brand-panel">
        <div className="brand-header">
          <div className="brand-icon">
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

        <div className="brand-content">
          <h1>
            Learn together.
            <br />
            Grow together.
          </h1>
          <p>Share what you know. Discover what you can learn.</p>
        </div>

        <div className="exchange-illustration">
          <svg
            className="exchange-svg"
            viewBox="0 0 420 230"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Two people exchanging skills"
          >
            <rect
              width="420"
              height="230"
              rx="24"
              fill="#FFFFFF"
              fillOpacity="0.13"
            />

            <circle cx="104" cy="88" r="34" fill="#FFD9B8" />

            <path d="M69 83c2-36 66-48 72 0-19-15-42-15-72 0Z" fill="#302C5D" />

            <path d="M48 192c3-56 25-78 57-78s55 22 58 78" fill="#F7F4FF" />

            <circle cx="300" cy="88" r="34" fill="#EFC5A5" />

            <path
              d="M266 82c5-39 63-43 70 2-21-13-47-14-70-2Z"
              fill="#27264B"
            />

            <path d="M244 192c3-56 25-78 57-78s55 22 58 78" fill="#D5ECFF" />

            <path
              d="M151 104h95"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="7 10"
            />

            <path
              d="m226 91 20 13-20 13"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <rect
              x="165"
              y="24"
              width="78"
              height="34"
              rx="17"
              fill="#FFFFFF"
            />

            <text
              x="204"
              y="47"
              textAnchor="middle"
              fontFamily="Inter, Arial, sans-serif"
              fontSize="13"
              fontWeight="700"
              fill="#5B4BC4"
            >
              EXCHANGE
            </text>
          </svg>
        </div>

        <p className="brand-footer">
          A community built on curiosity and collaboration.
        </p>
      </section>

      <section className="signin-card">
        <div className="signin-content">
          <header className="signin-heading">
            <h2>Welcome</h2>
            <p>Sign in to continue your skill-sharing journey.</p>
          </header>

          <form onSubmit={handleSubmit}>
            <div className="form-group email-group">
              <label htmlFor="email">Email address</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group password-group">
              <label htmlFor="password">Password</label>

              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="signin-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {error && (
              <p
                role="alert"
                style={{
                  color: "#d93025",
                  fontSize: 13,
                  marginBottom: 14,
                }}
              >
                {error}
              </p>
            )}

            <button type="submit" className="signin-button" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="divider">
            <span />
            <p>or</p>
            <span />
          </div>

          <div className="google-login-wrapper">
            <button
              type="button"
              className="google-button"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <span className="google-icon">G</span>
              Continue with Google
            </button>
          </div>

          <p className="signup-link">
            Don’t have an account? <Link to="/signup">Create account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Signin;
