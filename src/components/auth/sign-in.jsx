import { useState } from "react";
import { Link } from "react-router-dom";
import "./sign-in.css";

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a15.8 15.8 0 0 1-3.2 4.1M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4.3-.9" />
    </svg>
  );
}

function SignIn({
  businessName = "Counter POS",
  theme = "system",
  onThemeChange,
  onCreateAccount,
  onForgotPassword,
  onSignIn,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!onSignIn) {
      setMessage(
        "The sign-in screen is ready. Connect your authentication function to verify these details.",
      );
      return;
    }

    try {
      await onSignIn({ email, password });
    } catch (error) {
      setMessage(
        error.message ||
          "We could not sign you in. Check your details and try again.",
      );
    }
  }

  function handleForgotPassword() {
    if (onForgotPassword) {
      onForgotPassword(email);
      return;
    }

    setMessage(
      "Password recovery will be available when account authentication is connected.",
    );
  }

  function handleCreateAccount() {
    if (onCreateAccount) {
      onCreateAccount();
      return;
    }

    setMessage("Account registration will be added to this workspace next.");
  }

  return (
    <div className={`signin-page theme-${theme}`}>
      {message && (
        <div className="signin-toast" role="status" aria-live="polite">
          <span className="signin-toast-icon" aria-hidden="true">
            i
          </span>
          <p>{message}</p>
          <button
            type="button"
            className="signin-toast-close"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      )}

      <section className="signin-form-panel" aria-labelledby="signin-title">
        <header className="signin-brand-row">
          <Link className="signin-brand" to="/" aria-label="Counter POS home">
            <span className="signin-brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M3 10.5 12 4l9 6.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9Z" />
                <path d="M8 21v-7h8v7M3 10.5h18" />
              </svg>
            </span>
            <span>{businessName}</span>
          </Link>
          <label className="signin-theme-picker">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="4" width="18" height="13" rx="2" />
              <path d="M8 21h8m-4-4v4" />
            </svg>
            <select
              aria-label="Choose appearance theme"
              value={theme}
              onChange={(event) => onThemeChange?.(event.target.value)}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </header>

        <div className="signin-content">
          <p className="signin-eyebrow">WELCOME BACK</p>
          <h1 id="signin-title">Sign in to your workspace</h1>
          <p className="signin-description">
            Use your workspace credentials to continue.
          </p>

          <form className="signin-form" onSubmit={handleSubmit}>
            <label htmlFor="signin-email">Email</label>
            <input
              id="signin-email"
              type="email"
              autoComplete="username"
              placeholder="you@store.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="signin-password">Password</label>
            <div className="signin-password-field">
              <input
                id="signin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                className="signin-password-toggle"
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((isVisible) => !isVisible)}
              >
                <EyeIcon hidden={!showPassword} />
              </button>
            </div>

            <div className="signin-forgot-row">
              <button type="button" onClick={handleForgotPassword}>
                Forgot password?
              </button>
            </div>

            <p className="signin-hint">
              Sign in with your account, or create an account and submit your
              business details for review.
            </p>

            <button className="signin-submit" type="submit">
              Sign in <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="signin-divider" />
          <p className="signin-create-copy">
            New to Counter POS?{" "}
            <button type="button" onClick={handleCreateAccount}>
              Create your account and business workspace
            </button>
          </p>
        </div>

        <footer className="signin-footer">
          <span>© 2026 Counter POS</span>
          <Link className="signin-back-home" to="/">
            <span aria-hidden="true">←</span> Back to landing page
          </Link>
        </footer>
      </section>

      <aside className="signin-showcase" aria-label="Counter POS overview">
        <div className="signin-showcase-copy">
          <p className="signin-showcase-eyebrow">YOUR BUSINESS, IN FOCUS</p>
          <h2>
            Sell smarter.
            <br />
            Grow with confidence.
          </h2>
          <p>
            Sales, stock, and payments — clear, connected, and ready when you
            are.
          </p>
        </div>

        <div className="signin-dashboard-preview" aria-hidden="true">
          <aside className="signin-preview-sidebar">
            <strong>
              <span>⌂</span> Counter POS
            </strong>
            <span className="selected">▦ &nbsp; Dashboard</span>
            <span>▣ &nbsp; Sales &amp; POS</span>
            <span>◇ &nbsp; Inventory</span>
            <span>▤ &nbsp; Reports</span>
            <span>⚙ &nbsp; Settings</span>
          </aside>
          <div className="signin-preview-main">
            <h3>Welcome back!</h3>
            <div className="signin-preview-stats">
              <div>
                <small>Total sales</small>
                <strong>KSh 245,680</strong>
              </div>
              <div>
                <small>Transactions</small>
                <strong>356</strong>
              </div>
              <div>
                <small>Low stock</small>
                <strong>12 items</strong>
              </div>
            </div>
            <div className="signin-preview-chart">
              <span>Sales overview</span>
              <svg viewBox="0 0 380 120" preserveAspectRatio="none">
                <path d="M0 95 C34 70 44 84 76 54 S119 83 157 48 204 71 241 35 292 58 333 27 359 40 380 14" />
                <path d="M0 108 C45 94 62 98 99 80 S155 96 193 69 241 83 275 62 337 76 380 48" />
              </svg>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default SignIn;
