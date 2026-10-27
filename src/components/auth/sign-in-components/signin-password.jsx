import { EyeIcon } from "./signin-icons";

function SignInPasswordField({
  password,
  showPassword,
  onPasswordChange,
  onTogglePassword,
}) {
  return (
    <>
      <label htmlFor="signin-password">Password</label>
      <div className="signin-password-field">
        <input
          id="signin-password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Enter your password"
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
    </>
  );
}

export default SignInPasswordField;
