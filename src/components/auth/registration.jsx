import { useState } from "react";
import "./sign-in.css";
import SignInBrand from "./sign-in-components/signin-brand";
import SignInShowcase from "./sign-in-components/signin-showcase";
import SignInToast from "./sign-in-components/signin-toast";
import { useSignInMessage } from "./sign-in-components/signin-message";
import RegistrationFooter from "./registration-components/registration-footer";
import RegistrationForm from "./registration-components/registration-form";

const passwordRules = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (value) => value.length >= 8,
  },
  {
    id: "uppercase",
    label: "An uppercase letter",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: "lowercase",
    label: "A lowercase letter",
    test: (value) => /[a-z]/.test(value),
  },
  { id: "number", label: "A number", test: (value) => /[0-9]/.test(value) },
  {
    id: "symbol",
    label: "A symbol",
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
];

function AccountRegistration({
  theme = "system",
  onThemeChange,
  onSignIn,
  onRegistrationComplete,
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { message, messageRevision, showMessage, dismissMessage } =
    useSignInMessage();

  const passedRules = passwordRules.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  const strength = passedRules.filter((rule) => rule.passed).length;
  const strengthLabel = password
    ? ["Weak", "Weak", "Weak", "Fair", "Good", "Strong"][strength]
    : "Not entered";

  function handleSubmit(event) {
    event.preventDefault();
    dismissMessage();

    if (strength !== passwordRules.length) {
      showMessage("Please meet all five password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match yet.");
      return;
    }

    if (onRegistrationComplete) {
      onRegistrationComplete({
        fullName: fullName.trim(),
        email: email.trim(),
      });
      return;
    }

    showMessage("Your account details are ready for the next setup step.");
  }

  return (
    <div className={`signin-page registration-page theme-${theme}`}>
      <SignInToast
        message={message}
        revision={messageRevision}
        onDismiss={dismissMessage}
      />

      <section
        className="signin-form-panel"
        aria-labelledby="registration-title"
      >
        <SignInBrand
          businessName="Counter POS"
          theme={theme}
          onThemeChange={onThemeChange}
        />

        <div className="signin-content registration-content">
          <p className="signin-eyebrow">CREATE YOUR WORKSPACE ACCOUNT</p>
          <h1 id="registration-title">Create your account</h1>
          <p className="signin-description">
            Start with your details. We’ll help you set up the business next.
          </p>

          <RegistrationForm
            fullName={fullName}
            email={email}
            password={password}
            confirmPassword={confirmPassword}
            showPassword={showPassword}
            showConfirmPassword={showConfirmPassword}
            passedRules={passedRules}
            strength={strength}
            strengthLabel={strengthLabel}
            onFullNameChange={setFullName}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onConfirmPasswordChange={setConfirmPassword}
            onTogglePassword={() => setShowPassword((visible) => !visible)}
            onToggleConfirmPassword={() =>
              setShowConfirmPassword((visible) => !visible)
            }
            onSubmit={handleSubmit}
          />

          <div className="signin-divider" />
          <p className="signin-create-copy">
            Already have an account?{" "}
            <button type="button" onClick={onSignIn}>
              Sign in
            </button>
          </p>
        </div>

        <RegistrationFooter />
      </section>

      <SignInShowcase />
    </div>
  );
}

export default AccountRegistration;
