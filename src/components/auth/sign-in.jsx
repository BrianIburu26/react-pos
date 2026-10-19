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
      <h2>Sign in to your workspace</h2>
      <p>Enter your account details to continue.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          className="password-toggle"
          type="button"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? "Hide password" : "Show password"}
        </button>

        <button type="submit">Sign in</button>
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
