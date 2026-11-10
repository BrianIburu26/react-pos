import "./sign-in.css";
import SignInBrand from "./sign-in-components/signin-brand";
import SignInFooter from "./sign-in-components/signin-footer";
import SignInForm from "./sign-in-components/signin-form";
import SignInShowcase from "./sign-in-components/signin-showcase";
import SignInToast from "./sign-in-components/signin-toast";
import { useSignInMessage } from "./sign-in-components/signin-message";
import { useState } from "react";

function SignIn({
  businessName = "Counter POS",
  theme = "system",
  onThemeChange,
  onCreateAccount,
  onForgotPassword,
  onSignIn,
  isSigningIn = false,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { message, messageRevision, messageDuration, showMessage, dismissMessage } =
    useSignInMessage();

  async function handleSubmit(event) {
    event.preventDefault();
    dismissMessage();

    if (!onSignIn) {
      showMessage(
        "The sign-in screen is ready. Connect your authentication function to verify these details.",
      );
      return;
    }

    try {
      await onSignIn({ email, password });
    } catch (error) {
      showMessage(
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

    showMessage(
      "Password recovery will be available when account authentication is connected.",
    );
  }

  function handleCreateAccount() {
    if (onCreateAccount) {
      onCreateAccount();
      return;
    }

    showMessage("Account registration will be added to this workspace next.");
  }

  return (
    <div className={`signin-page theme-${theme}`}>
      <SignInToast
        message={message}
        revision={messageRevision}
        durationMs={messageDuration}
        onDismiss={dismissMessage}
      />

      <section className="signin-form-panel" aria-labelledby="signin-title">
        <SignInBrand
          businessName={businessName}
          theme={theme}
          onThemeChange={onThemeChange}
        />

        <SignInForm
          email={email}
          password={password}
          showPassword={showPassword}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onTogglePassword={() => setShowPassword((visible) => !visible)}
          onSubmit={handleSubmit}
          isSigningIn={isSigningIn}
          onForgotPassword={handleForgotPassword}
          onCreateAccount={handleCreateAccount}
        />

        <SignInFooter />
      </section>

      <SignInShowcase />
    </div>
  );
}

export default SignIn;
