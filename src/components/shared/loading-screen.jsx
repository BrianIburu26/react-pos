import { Store } from "lucide-react";
import "./loading-screen.css";

function LoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-card">
        <div className="loading-brand">
          <span className="loading-brand-mark">
            <Store size={22} strokeWidth={2} aria-hidden="true" />
          </span>

          <span className="loading-brand-copy">
            <strong>Counter POS</strong>
            <small>Point of sale workspace</small>
          </span>
        </div>

        <div className="loading-spinner" aria-hidden="true">
          <span />
        </div>

        <h1>Preparing your workspace</h1>
        <p>Loading your business tools. This will only take a moment.</p>

        <div className="loading-progress" aria-hidden="true">
          <span />
        </div>
      </div>

      <p className="loading-footer">Your workspace is getting ready</p>
    </div>
  );
}

export default LoadingScreen;