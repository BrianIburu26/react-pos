import { AlertTriangle, Clock3, LogOut, RefreshCw, Store } from "lucide-react";
import { useState } from "react";
import Button from "../components/shared/button.jsx";
import StatusCard from "../components/shared/status-card.jsx";

function WorkspaceAccessStatus({ status, business, errorMessage, onRetry, onSignOut }) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isPending = status === "pending";
  const isRejected = status === "rejected";
  const isUnavailable = status === "unavailable";

  async function handleSignOut() {
    setIsSigningOut(true);
    await onSignOut();
    setIsSigningOut(false);
  }

  return (
    <div className="tw:grid tw:min-h-dvh tw:place-items-center tw:bg-brayo-page tw:p-6">
      <StatusCard className="tw:max-w-lg" aria-live="polite">
        <span className={"tw:mx-auto tw:mb-5 tw:grid tw:size-14 tw:place-items-center tw:rounded-2xl " + (isRejected || isUnavailable ? "tw:bg-amber-100 tw:text-amber-800" : "tw:bg-brayo-primary tw:text-white")}>
          {isPending ? <Clock3 size={25} /> : isRejected || isUnavailable ? <AlertTriangle size={25} /> : <Store size={25} />}
        </span>
        <p className="tw:mt-0 tw:mb-2 tw:text-xs tw:font-bold tw:tracking-widest tw:text-brayo-muted">COUNTER POS WORKSPACE</p>
        <h1 className="tw:m-0 tw:text-2xl tw:font-bold tw:sm:text-3xl">
          {isPending
            ? "Your application is under review"
            : isRejected
              ? "Your application needs attention"
              : isUnavailable
                ? "We can’t check your workspace"
                : "Set up your business workspace"}
        </h1>
        <p className="tw:mt-3 tw:mb-0 tw:wrap-anywhere tw:text-sm tw:leading-relaxed tw:text-brayo-muted">
          {isPending
            ? `${business?.name ?? "Your business"} is waiting for administrator approval. You’ll be able to use the POS once it is approved.`
            : isRejected
              ? business?.verificationNote || "Your application was not approved. Contact support for help with the next steps."
              : isUnavailable
                ? errorMessage || "Check that the backend is running, then try again."
                : "Finish the business setup form before opening the dashboard."}
        </p>
        <div className="tw:mt-6 tw:flex tw:flex-col tw:justify-center tw:gap-2 tw:sm:flex-row">
          {isUnavailable && (
            <Button variant="primary" onClick={onRetry}>
              <RefreshCw size={16} aria-hidden="true" /> Try again
            </Button>
          )}
          <Button onClick={handleSignOut} disabled={isSigningOut}>
            <LogOut size={16} aria-hidden="true" />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </StatusCard>
    </div>
  );
}

export default WorkspaceAccessStatus;
