import { useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import { Link, useLocation } from "react-router-dom";
import "../auth/sign-in.css";
import SignInBrand from "../auth/sign-in-components/signin-brand";
import SignInToast from "../auth/sign-in-components/signin-toast";
import { useSignInMessage } from "../auth/sign-in-components/signin-message";
import BusinessSetupProgress from "./business-progress";
import BusinessSetupShowcase from "./business-showcase";
import WorkspaceStepFields from "./workspace-fields";

const stepTitles = ["Business", "Operations", "Account", "Review"];

function BusinessSetup({ theme = "system", onThemeChange, onComplete }) {
  const { updateBusinessSettings } = usePosData();
  const location = useLocation();
  const registeredAccount = location.state?.account ?? {};
  const [activeStep, setActiveStep] = useState(0);
  const [details, setDetails] = useState({
    businessName: "",
    businessType: "",
    registrationNumber: "",
    taxPin: "",
    offering: "",
    location: "",
    phone: "",
    businessEmail: "",
    currency: "KES",
    timezone: "Africa/Nairobi",
    ownerName: registeredAccount.fullName ?? "",
    ownerEmail: registeredAccount.email ?? "",
    ownerRole: "owner",
  });
  const { message, messageRevision, showMessage, dismissMessage } =
    useSignInMessage();

  function handleFieldChange(field, value) {
    setDetails((currentDetails) => ({ ...currentDetails, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    dismissMessage();

    if (activeStep < stepTitles.length - 1) {
      setActiveStep((currentStep) => currentStep + 1);
      return;
    }

    updateBusinessSettings({
      businessName: details.businessName,
      businessType: details.businessType,
      offering: details.offering,
      businessPhone: details.phone,
      businessEmail: details.businessEmail,
    });
    onComplete?.(details);
    showMessage(
      "Your workspace details are ready. Connect the backend to submit them for administrator review.",
    );
  }

  function handleBack() {
    dismissMessage();
    setActiveStep((currentStep) => Math.max(0, currentStep - 1));
  }

  return (
    <div className={`signin-page workspace-setup-page theme-${theme}`}>
      <SignInToast
        message={message}
        revision={messageRevision}
        onDismiss={dismissMessage}
      />

      <section
        className="signin-form-panel workspace-setup-panel"
        aria-labelledby="workspace-step-title"
      >
        <SignInBrand
          businessName="Counter POS"
          theme={theme}
          onThemeChange={onThemeChange}
        />

        <div className="signin-content workspace-setup-content">
          <p className="signin-eyebrow">SET UP YOUR WORKSPACE</p>
          <h1 id="workspace-step-title">{stepTitles[activeStep]}</h1>
          <p className="signin-description">
            Step {activeStep + 1} of {stepTitles.length} · New workspaces remain
            inactive until approved.
          </p>

          <BusinessSetupProgress activeStep={activeStep} />

          <form
            className="signin-form workspace-setup-form"
            onSubmit={handleSubmit}
          >
            <WorkspaceStepFields
              step={activeStep}
              details={details}
              onChange={handleFieldChange}
            />

            <div className="workspace-setup-actions">
              {activeStep > 0 ? (
                <button
                  className="workspace-back-button"
                  type="button"
                  onClick={handleBack}
                >
                  Back
                </button>
              ) : (
                <span />
              )}
              <button className="signin-submit" type="submit">
                {activeStep === stepTitles.length - 1
                  ? "Submit for review"
                  : "Continue"}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>

        <footer className="signin-footer workspace-setup-footer">
          <span>© 2026 Counter POS</span>
          <Link className="signin-back-home" to="/login">
            <span aria-hidden="true">←</span> Back to sign in
          </Link>
        </footer>
      </section>

      <BusinessSetupShowcase />
    </div>
  );
}

export default BusinessSetup;
