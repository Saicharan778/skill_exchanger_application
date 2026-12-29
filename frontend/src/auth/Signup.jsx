import React, { useState } from "react";
import "./Signup.css";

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

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    console.log("Signup details:", formData);

    // Connect your registration API here.
  };

  const handleGoogleSignup = () => {
    console.log("Google signup clicked");

    // Integrate Google OAuth here.
  };

  return (
    <main className="signup-page">
      {/* LEFT BRAND PANEL */}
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

        {/* SKILL EXCHANGE ILLUSTRATION */}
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

            {/* LEFT PERSON */}
            <circle cx="104" cy="88" r="34" fill="#FFD9B8" />

            <path d="M69 83c2-36 66-48 72 0-19-15-42-15-72 0Z" fill="#302C5D" />

            <path d="M48 192c3-56 25-78 57-78s55 22 58 78" fill="#F7F4FF" />

            {/* RIGHT PERSON */}
            <circle cx="300" cy="88" r="34" fill="#EFC5A5" />

            <path
              d="M266 82c5-39 63-43 70 2-21-13-47-14-70-2Z"
              fill="#27264B"
            />

            <path d="M244 192c3-56 25-78 57-78s55 22 58 78" fill="#D5ECFF" />

            {/* EXCHANGE ARROW */}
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

            {/* EXCHANGE LABEL */}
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

      {/* RIGHT SIGNUP CARD */}
      <section className="signup-card">
        <div className="signup-content">
          <header className="signup-heading">
            <h2>Create your account</h2>

            <p>Start exchanging skills with a community of learners.</p>
          </header>

          <form onSubmit={handleSubmit}>
            {/* FULL NAME */}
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

            {/* EMAIL */}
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

            {/* PASSWORD */}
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

            {/* CONFIRM PASSWORD */}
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

            {/* CREATE ACCOUNT */}
            <button type="submit" className="signup-submit-button">
              Create Account
            </button>
          </form>

          {/* DIVIDER */}
          <div className="signup-divider">
            <span></span>
            <p>or</p>
            <span></span>
          </div>

          {/* GOOGLE SIGNUP */}
          <button
            type="button"
            className="signup-google-button"
            onClick={handleGoogleSignup}
          >
            <span className="signup-google-icon">G</span>
            <span>Continue with Google</span>
          </button>

          {/* SIGNIN LINK */}
          <p className="signup-login-link">
            Already have an account?
            <a href="/signin">Sign in</a>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Signup;
