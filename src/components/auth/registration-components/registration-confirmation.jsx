import { ArrowRight, Mail } from "lucide-react";

function RegistrationConfirmation({ email, onSignIn }) {
  return (
    <section
      className="registration-confirmation"
      aria-labelledby="registration-confirmation-title"
    >
      <span className="registration-confirmation-icon" aria-hidden="true">
        <Mail size={23} />
      </span>

      <p className="signin-eyebrow">ACCOUNT CREATED</p>
      <h2 id="registration-confirmation-title">Check your email</h2>
      <p>
        We sent a confirmation link to <strong>{email}</strong>. Confirm your
        address, then sign in to continue setting up your business.
      </p>

      <button
        className="signin-submit registration-confirmation-button"
        type="button"
        onClick={onSignIn}
      >
        Continue to sign in
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </section>
  );
}

export default RegistrationConfirmation;
