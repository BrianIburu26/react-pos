import { AlertTriangle, Clock3, LogOut, RefreshCw, Store } from "lucide-react";
import { useState } from "react";
import "./workspace-access-status.css";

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
    <main className="workspace-access-page">
      <section className="workspace-access-card" aria-live="polite">
        <span className={`workspace-access-icon ${isRejected || isUnavailable ? "attention" : ""}`}>
          {isPending ? <Clock3 size={25} /> : isRejected || isUnavailable ? <AlertTriangle size={25} /> : <Store size={25} />}
        </span>
        <p className="workspace-access-eyebrow">COUNTER POS WORKSPACE</p>
        <h1>
          {isPending
            ? "Your application is under review"
            : isRejected
              ? "Your application needs attention"
              : isUnavailable
                ? "We can’t check your workspace"
                : "Set up your business workspace"}
        </h1>
        <p className="workspace-access-copy">
          {isPending
            ? `${business?.name ?? "Your business"} is waiting for administrator approval. You’ll be able to use the POS once it is approved.`
            : isRejected
              ? business?.verificationNote || "Your application was not approved. Contact support for help with the next steps."
              : isUnavailable
                ? errorMessage || "Check that the backend is running, then try again."
                : "Finish the business setup form before opening the dashboard."}
        </p>
        <div className="workspace-access-actions">
          {isUnavailable && (
            <button type="button" onClick={onRetry}>
              <RefreshCw size={16} aria-hidden="true" /> Try again
            </button>
          )}
          <button className="workspace-access-signout" type="button" onClick={handleSignOut} disabled={isSigningOut}>
            <LogOut size={16} aria-hidden="true" />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default WorkspaceAccessStatus;
