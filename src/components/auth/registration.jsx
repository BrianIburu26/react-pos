import "./sign-in.css";
import { useState } from "react";

function AccountRegistration({ onSignIn, onRegistrationComplete }) {
  /* Declaring Variable*/
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  /*Generating the password rules to be used in our system*/
  const passwordRules = [
    {
      label: "At least 8 characters",
      passed: password.length >= 8,
    },
    {
      label: "An uppercase letter",
      passed: /[A-Z]/.test(password),
    },
    {
      label: "A lowercase letter",
      passed: /[a-z]/.test(password),
    },
    {
      label: "A number",
      passed: /[0-9]/.test(password),
    },
    {
      label: "A symbol",
      passed: /[^A-Za-z0-9\s]/.test(password),
    },
  ];
  /*Checking whether our password rule have met their criteria*/
  const allPasswordRulesPassed = passwordRules.every((rule) => rule.passed);
  /*Counting the rules that pass*/
  const passedRuleCount = passwordRules.filter((rule) => rule.passed).length;
  /*Choosing a label and class for rules counting rules that pass*/
  let strengthLabel = "Not entered";
  let strengthClass = "empty";

  /*Choosing new values based on the count*/
  if (passedRuleCount >= 1 && passedRuleCount <= 2) {
    strengthLabel = "Weak";
    strengthClass = "weak";
  } else if (passedRuleCount >= 3 && passedRuleCount <= 4) {
    strengthLabel = "Getting stronger";
    strengthClass = "medium";
  } else if (passedRuleCount === passwordRules.length) {
    strengthLabel = "Strong";
    strengthClass = "strong";
  }

  const strengthPercent = (passedRuleCount / passwordRules.length) * 100;

  function handleRegister(e) {
    e.preventDefault();

    if (!allPasswordRulesPassed) {
      setMessage("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    onRegistrationComplete();
  }

  return (
    <section id="create-account" className="sign-in-section">
      <div className="sign-in-brand">
        <span className="sign-in-logo" aria-hidden="true">
          CP
        </span>
        <span>Counter POS</span>
      </div>

      <div className="sign-in-intro">
        <p className="sign-in-eyebrow">Create your workspace</p>
        <h2>Create your account</h2>
        <p>Enter your personal account details to get started.</p>
      </div>

      <form onSubmit={handleRegister}>
        <label htmlFor="full-name">Full name</label>
        <input
          id="full-name"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="register-password">Password</label>
        <div className="password-field">
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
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

        <ul className="password-rules">
          {passwordRules.map((rule) => (
            <li
              key={rule.label}
              className={rule.passed ? "password-rule passed" : "password-rule"}
            >
              <span>{rule.passed ? "✓" : "○"}</span>
              {rule.label}
            </li>
          ))}
        </ul>

        <div className="password-strength-track">
          <div
            className={`password-strength-fill ${strengthClass}`}
            style={{ width: `${strengthPercent}%` }}
          />
        </div>

        <p className={`password-strength-text ${strengthClass}`}>
          Password strength: {strengthLabel} ({passedRuleCount} of{" "}
          {passwordRules.length} rules)
        </p>

        <label htmlFor="confirm-password">Confirm password</label>
        <div className="password-field">
          <input
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button
            className="password-toggle"
            type="button"
            aria-label={
              showConfirmPassword
                ? "Hide confirmation password"
                : "Show confirmation password"
            }
            aria-pressed={showConfirmPassword}
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button className="sign-in-submit" type="submit">
          Create account
        </button>
      </form>

      <p className="auth-switch-copy">
        Already have an account?{" "}
        <button className="auth-switch" type="button" onClick={onSignIn}>
          Sign in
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
export default AccountRegistration;
