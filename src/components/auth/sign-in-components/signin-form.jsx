import SignInPasswordField from "./signin-password";

function SignInForm({
  email,
  password,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
  isSigningIn,
  onForgotPassword,
  onCreateAccount,
}) {
  return (
    <div className="signin-content">
      <p className="signin-eyebrow">WELCOME BACK</p>
      <h1 id="signin-title">Sign in to your workspace</h1>
      <p className="signin-description">
        Use your workspace credentials to continue.
      </p>

      <form className="signin-form" onSubmit={onSubmit}>
        <label htmlFor="signin-email">Email</label>
        <input
          id="signin-email"
          type="email"
          autoComplete="username"
          placeholder="you@store.com"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          required
        />

        <SignInPasswordField
          password={password}
          showPassword={showPassword}
          onPasswordChange={onPasswordChange}
          onTogglePassword={onTogglePassword}
        />

        <div className="signin-forgot-row">
          <button type="button" onClick={onForgotPassword}>
            Forgot password?
          </button>
        </div>

        <p className="signin-hint">
          Sign in with your account, or create an account and submit your
          business details for review.
        </p>

        <button className="signin-submit" type="submit" disabled={isSigningIn}>
          {isSigningIn ? "Signing in…" : <>Sign in <span aria-hidden="true">→</span></>}
        </button>
      </form>

      <div className="signin-divider" />
      <p className="signin-create-copy">
        New to Counter POS?{" "}
        <button type="button" onClick={onCreateAccount}>
          Create your account and business workspace
        </button>
      </p>
    </div>
  );
}

export default SignInForm;
