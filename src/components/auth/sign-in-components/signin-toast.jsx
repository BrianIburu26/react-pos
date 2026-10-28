import { LockKeyhole } from "lucide-react";
import "../sign-in.css";

function SignInToast({ message, revision, onDismiss, durationMs = 5000 }) {
  if (!message) return null;

  return (
    <div
      className="signin-toast"
      role="status"
      aria-live="polite"
      style={{ "--signin-toast-duration": durationMs + "ms" }}
    >
      <span className="signin-toast-icon" aria-hidden="true"><LockKeyhole size={15} /></span>
      <p>{message}</p>
      <button type="button" className="signin-toast-close" aria-label="Dismiss message" onClick={onDismiss}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
      </button>
      <div className="signin-toast-timer" aria-hidden="true"><span key={revision} /></div>
    </div>
  );
}

export default SignInToast;
