import { useState } from "react";
import "./sign-in.css";

function SignIn({ onCreateAccount }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setMessage("Form received. Real sign-in will be connected later.");
  }

  return (
    <section id="sign-in-form" className="sign-in-section">
      <div className="sign-in-brand">
        <span className="sign-in-logo" aria-hidden="true">
          CP
        </span>
        <span>Counter POS</span>
      </div>

      <div className="sign-in-intro">
        <p className="sign-in-eyebrow">Workspace access</p>
        <h2>Sign in to your workspace</h2>
        <p>Enter your account details to continue.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="you@business.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="password-toggle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button className="sign-in-submit" type="submit">
          Sign in
        </button>
      </form>

      <p className="auth-switch-copy">
        New to Counter POS?{" "}
        <button className="auth-switch" type="button" onClick={onCreateAccount}>
          Create an account
        </button>
      </p>

      {message && (
        <p className="sign-in-message" role="status">
          {message}
        </p>
      )}
    </section>
  );
}

export default SignIn;
