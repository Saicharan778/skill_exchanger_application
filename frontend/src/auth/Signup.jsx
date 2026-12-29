import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { firebaseAuth, googleProvider } from "../firebase";
import { useAuth } from "../context/AuthContext";
import "./Signup.css";

function makeUsername(fullName, email) {
  const fromName = fullName.toLowerCase().replace(/[^a-z0-9_]/g, "");

  const fromEmail = (email.split("@")[0] || "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  const base = (fromName.length >= 3 ? fromName : fromEmail).slice(0, 24);
  const safeBase = (base + "user").slice(0, 24);

  return `${safeBase}_${Math.floor(1000 + Math.random() * 9000)}`;
}

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signUp, signInWithFirebase } = useAuth();
  const navigate = useNavigate();

  // Firebase Google signup/login
  const handleGoogleSignup = async () => {
    setError("");
    setLoading(true);

    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);

      // Get Firebase ID token
      const idToken = await result.user.getIdToken();

      // Authenticate with your backend
      await signInWithFirebase(idToken);

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Firebase Google signup error:", err);

      if (err.code === "auth/popup-closed-by-user") {
        setError("Google sign-in was cancelled. Please try again.");
      } else if (err.code === "auth/popup-blocked") {
        setError(
          "Google sign-in popup was blocked. Allow popups and try again.",
        );
      } else {
        setError(err.message || "Google signup failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  // Email and password registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 8 || formData.password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const username = makeUsername(formData.fullName, formData.email);

      await signUp({
        username,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.message || "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signup-page">
      <section className="signup-brand-panel">
        <div className="signup-brand-header">
          <div className="signup-brand-icon">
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

        <div className="signup-brand-content">
          <h1>
            Learn together.
            <br />
            Grow together.
          </h1>
          <p>Share what you know. Discover what you can learn.</p>
        </div>

        <div className="signup-illustration">
          <svg
            viewBox="0 0 420 230"
            className="signup-illustration-svg"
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
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="7 10"
              fill="none"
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

        <p className="signup-brand-footer">
          A community built on curiosity and collaboration.
        </p>
      </section>

      <section className="signup-card">
        <div className="signup-content">
          <header className="signup-heading">
            <h2>Create your account</h2>
            <p>Start exchanging skills with a community of learners.</p>
          </header>

          <form onSubmit={handleSubmit}>
            <div className="signup-form-group">
              <label htmlFor="fullName">Full name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                placeholder="Your full name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="signupEmail">Email address</label>
              <input
                type="email"
                id="signupEmail"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="signupPassword">Password</label>

              <div className="signup-password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  id="signupPassword"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />

                <button
                  type="button"
                  className="signup-show-password"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="signup-form-group">
              <label htmlFor="confirmPassword">Confirm password</label>

              <div className="signup-password-input">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="signup-show-password"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <p className="signup-password-hint">
              Use at least 8 characters, including a number.
            </p>

            {error && (
              <p className="signup-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="signup-submit-button"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="signup-divider">
            <span></span>
            <p>or</p>
            <span></span>
          </div>

          <div className="google-login-wrapper">
            <button
              type="button"
              className="google-button"
              onClick={handleGoogleSignup}
              disabled={loading}
            >
              <span className="google-icon">G</span>
              {loading ? "Please wait..." : "Continue with Google"}
            </button>
          </div>

          <p className="signup-login-link">
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Signup;
