import { EyeIcon } from "../sign-in-components/signin-icons";

function RegistrationForm({
  fullName,
  email,
  password,
  confirmPassword,
  showPassword,
  showConfirmPassword,
  passedRules,
  strength,
  strengthLabel,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onTogglePassword,
  onToggleConfirmPassword,
  isSubmitting,
  onSubmit,
}) {
  return (
    <form className="signin-form registration-form" onSubmit={onSubmit}>
      <label htmlFor="registration-name">Full name</label>
      <input
        id="registration-name"
        type="text"
        autoComplete="name"
        placeholder="e.g. Brian Iburu"
        value={fullName}
        onChange={(event) => onFullNameChange(event.target.value)}
        required
      />

      <label htmlFor="registration-email">Email</label>
      <input
        id="registration-email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        required
      />

      <label htmlFor="registration-password">Password</label>
      <div className="signin-password-field">
        <input
          id="registration-password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          required
        />
        <button
          className="signin-password-toggle"
          type="button"
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          onClick={onTogglePassword}
        >
          <EyeIcon hidden={!showPassword} />
        </button>
      </div>

      <ul
        className="registration-password-rules"
        aria-label="Password requirements"
      >
        {passedRules.map(({ id, label, passed }) => (
          <li className={passed ? "passed" : ""} key={id}>
            <span aria-hidden="true">{passed ? "✓" : "○"}</span>
            {label}
          </li>
        ))}
      </ul>

      <div
        className={`registration-strength-wrap strength-${strengthLabel.toLowerCase().replace(" ", "-")}`}
      >
        <div
          className="registration-strength"
          role="progressbar"
          aria-label="Password strength"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={strength}
          aria-valuetext={`${strengthLabel}, ${strength} of 5 requirements`}
        >
          <span style={{ width: `${strength * 20}%` }} />
        </div>
        <p className="registration-strength-label">
          Password strength: {strengthLabel} ({strength} of 5 rules)
        </p>
      </div>

      <label htmlFor="registration-confirm-password">Confirm password</label>
      <div className="signin-password-field">
        <input
          id="registration-confirm-password"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Enter the password again"
          value={confirmPassword}
          onChange={(event) => onConfirmPasswordChange(event.target.value)}
          required
        />
        <button
          className="signin-password-toggle"
          type="button"
          aria-label={
            showConfirmPassword ? "Hide confirmation" : "Show confirmation"
          }
          aria-pressed={showConfirmPassword}
          onClick={onToggleConfirmPassword}
        >
          <EyeIcon hidden={!showConfirmPassword} />
        </button>
      </div>

      <button className="signin-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Continue to business setup"}
        {!isSubmitting && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}

export default RegistrationForm;

