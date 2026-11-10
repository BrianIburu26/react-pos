import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import usePosData from "../../contexts/use-pos-data";
import "../auth/sign-in.css";
import SignInBrand from "../auth/sign-in-components/signin-brand";
import SignInToast from "../auth/sign-in-components/signin-toast";
import { useSignInMessage } from "../auth/sign-in-components/signin-message";
import RegistrationConfirmation from "../auth/registration-components/registration-confirmation";
import BusinessApplicationSubmitted from "./application-submitted";
import WorkspaceAccessStatus from "../../auth/workspace-access-status";
import BusinessSetupProgress from "./business-progress";
import BusinessSetupShowcase from "./business-showcase";
import WorkspaceStepFields from "./workspace-fields";
import {
  clearPendingBusinessSetup,
  readPendingBusinessSetup,
  savePendingBusinessSetup,
} from "./business-setup-storage";

const stepTitles = ["Business", "Operations", "Account", "Review"];
const passwordRules = [
  { id: "length", label: "At least 8 characters", test: (value) => value.length >= 8 },
  { id: "uppercase", label: "An uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { id: "lowercase", label: "A lowercase letter", test: (value) => /[a-z]/.test(value) },
  { id: "number", label: "A number", test: (value) => /[0-9]/.test(value) },
  { id: "symbol", label: "A symbol", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

const emptyDetails = {
  businessName: "",
  businessType: "",
  registrationNumber: "",
  taxPin: "",
  taxPinNeedsReentry: false,
  offering: "",
  location: "",
  phone: "",
  businessEmail: "",
  currency: "KES",
  timezone: "Africa/Nairobi",
  ownerName: "",
  ownerEmail: "",
  ownerRole: "owner",
};

function BusinessSetup({
  theme = "system",
  onThemeChange,
  existingUser,
  onCreateAccount,
  onSubmitApplication,
  onContinueToSignIn,
  onSignOut,
  onComplete,
}) {
  const {
    updateBusinessSettings,
    refreshWorkspace,
    workspaceStatus,
    workspaceBusiness,
  } = usePosData();
  const location = useLocation();
  const [savedDraft] = useState(() => readPendingBusinessSetup(existingUser?.email));
  const [initialDraft] = useState(
    () => {
      const routeDraft = location.state?.businessDetails;
      const owner = existingUser?.email?.toLowerCase();
      return owner && routeDraft?.ownerEmail?.trim().toLowerCase() === owner
        ? routeDraft
        : savedDraft;
    },
  );
  const [activeStep, setActiveStep] = useState(initialDraft ? 3 : 0);
  const [accountCreated, setAccountCreated] = useState(
    Boolean(initialDraft || existingUser),
  );
  const [details, setDetails] = useState(() => ({
    ...emptyDetails,
    ownerName:
      existingUser?.user_metadata?.full_name ??
      existingUser?.user_metadata?.name ??
      "",
    ownerEmail: existingUser?.email ?? "",
    ...initialDraft,
  }));
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState(
    () => (!existingUser && !location.state?.businessDetails ? savedDraft?.ownerEmail ?? "" : ""),
  );
  const [applicationRecord, setApplicationRecord] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { message, messageRevision, messageDuration, showMessage, dismissMessage } = useSignInMessage();

  const passedRules = passwordRules.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  const strength = passedRules.filter((rule) => rule.passed).length;
  const strengthLabel = password
    ? ["Weak", "Weak", "Weak", "Fair", "Good", "Strong"][strength]
    : "Not entered";

  function handleFieldChange(field, value) {
    setDetails((currentDetails) => ({
      ...currentDetails,
      [field]: value,
      ...(field === "taxPin" ? { taxPinNeedsReentry: false } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    dismissMessage();

    if (activeStep < 2) {
      setActiveStep((currentStep) => currentStep + 1);
      return;
    }

    if (activeStep === 2) {
      if (accountCreated) {
        setActiveStep(3);
        return;
      }

      if (strength !== passwordRules.length) {
        showMessage("Please meet all five password requirements.");
        return;
      }
      if (password !== confirmPassword) {
        showMessage("Your passwords do not match yet.");
        return;
      }
      if (!onCreateAccount) {
        showMessage("Account creation is not connected yet. Please try again later.");
        return;
      }

      setIsSubmitting(true);
      try {
        const result = await onCreateAccount({
          fullName: details.ownerName.trim(),
          email: details.ownerEmail.trim(),
          password,
        });

        if (result?.confirmationRequired) {
          savePendingBusinessSetup(details);
          setConfirmationEmail(details.ownerEmail.trim());
          return;
        }
        if (!result?.authenticated) {
          throw new Error("We could not finish creating your account. Please try again.");
        }

        clearPendingBusinessSetup(details.ownerEmail);
        setAccountCreated(true);
        setPassword("");
        setConfirmPassword("");
        setActiveStep(3);
        return;
      } catch (error) {
        showMessage(error.message || "We could not create your account. Please try again.");
        return;
      } finally {
        setIsSubmitting(false);
      }
    }
    if (!onSubmitApplication) {
      showMessage("Business application submission is not connected yet.");
      return;
    }

    setIsSubmitting(true);
    try {
      const application = await onSubmitApplication(details);
      await refreshWorkspace();
      updateBusinessSettings({
        businessName: details.businessName,
        businessType: details.businessType,
        offering: details.offering,
        businessPhone: details.phone,
        businessEmail: details.businessEmail,
      });
      clearPendingBusinessSetup(details.ownerEmail);
      setApplicationRecord(application);
      onComplete?.(details);
      showMessage("Your workspace application was submitted for review.");
    } catch (error) {
      showMessage(error.message || "We could not submit your workspace application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBack() {
    dismissMessage();
    setActiveStep((currentStep) => Math.max(0, currentStep - 1));
  }

  const accountFields = {
    password,
    confirmPassword,
    showPassword,
    showConfirmPassword,
    passedRules,
    strength,
    strengthLabel,
    onPasswordChange: setPassword,
    onConfirmPasswordChange: setConfirmPassword,
    onTogglePassword: () => setShowPassword((visible) => !visible),
    onToggleConfirmPassword: () => setShowConfirmPassword((visible) => !visible),
  };

  if (
    existingUser &&
    ["pending", "rejected", "unavailable"].includes(workspaceStatus)
  ) {
    return (
      <WorkspaceAccessStatus
        status={workspaceStatus}
        business={workspaceBusiness}
        onRetry={() => void refreshWorkspace()}
        onSignOut={onSignOut}
      />
    );
  }

  return (
    <div className={`signin-page workspace-setup-page theme-${theme}`}>
      <SignInToast
        message={message}
        revision={messageRevision}
        durationMs={messageDuration}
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

          <form className="signin-form workspace-setup-form" onSubmit={handleSubmit}>
            {applicationRecord ? (
              <BusinessApplicationSubmitted application={applicationRecord} />
            ) : confirmationEmail ? (
              <RegistrationConfirmation
                email={confirmationEmail}
                onSignIn={onContinueToSignIn}
              />
            ) : (
              <WorkspaceStepFields
                step={activeStep}
                details={details}
                onChange={handleFieldChange}
                account={accountFields}
                accountCreated={accountCreated}
              />
            )}

            {!confirmationEmail && !applicationRecord && (
              <div className="workspace-setup-actions">
                {activeStep > 0 ? (
                  <button
                    className="workspace-back-button"
                    type="button"
                    onClick={handleBack}
                    disabled={isSubmitting}
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button className="signin-submit" type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Creating account…"
                    : activeStep === 3
                      ? "Submit for review"
                      : activeStep === 2
                        ? accountCreated
                          ? "Continue to review"
                          : "Create account and continue"
                        : "Continue"}
                  {!isSubmitting && <span aria-hidden="true">→</span>}
                </button>
              </div>
            )}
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
