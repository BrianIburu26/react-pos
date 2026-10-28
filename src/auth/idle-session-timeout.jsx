import { useEffect, useRef, useState } from "react";
import { Clock3, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./auth-context.js";
import "./idle-session-timeout.css";

const IDLE_TIMEOUT_MS = 2 * 60 * 1000;
const WARNING_SECONDS = 30;

function formatCountdown(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function IdleSessionTimeout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const actionsRef = useRef({ signOut, navigate });
  const lastActivityRef = useRef(null);
  const isSigningOutRef = useRef(false);
  const [secondsRemaining, setSecondsRemaining] = useState(null);
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    actionsRef.current = { signOut, navigate };
  }, [navigate, signOut]);

  useEffect(() => {
    let isMounted = true;
    lastActivityRef.current = Date.now();

    async function signOutForInactivity() {
      if (isSigningOutRef.current) return;
      isSigningOutRef.current = true;

      try {
        await actionsRef.current.signOut();
        actionsRef.current.navigate("/login", {
          replace: true,
          state: { reason: "idle-timeout" },
        });
      } catch {
        if (!isMounted) return;
        isSigningOutRef.current = false;
        lastActivityRef.current = Date.now();
        setSecondsRemaining(null);
        setSignOutFailed(true);
      }
    }

    function updateCountdown() {
      if (isSigningOutRef.current) return;

      const idleTime = Date.now() - lastActivityRef.current;
      const millisecondsRemaining = IDLE_TIMEOUT_MS - idleTime;

      if (millisecondsRemaining <= 0) {
        void signOutForInactivity();
        return;
      }

      const seconds = Math.ceil(millisecondsRemaining / 1000);
      setSecondsRemaining(seconds <= WARNING_SECONDS ? seconds : null);
    }

    function recordActivity() {
      if (isSigningOutRef.current) return;

      if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
        void signOutForInactivity();
        return;
      }

      lastActivityRef.current = Date.now();
      setSecondsRemaining(null);
      setSignOutFailed(false);
    }

    const activityEvents = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"];
    const listenerOptions = { capture: true, passive: true };

    for (const eventName of activityEvents) {
      window.addEventListener(eventName, recordActivity, listenerOptions);
    }

    const timerId = window.setInterval(updateCountdown, 1000);

    function checkWhenTabReturns() {
      if (!document.hidden) updateCountdown();
    }

    document.addEventListener("visibilitychange", checkWhenTabReturns);

    return () => {
      isMounted = false;
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", checkWhenTabReturns);
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, recordActivity, listenerOptions);
      }
    };
  }, []);

  if (secondsRemaining === null && !signOutFailed) return null;

  const isWarning = secondsRemaining !== null;
  const progress = isWarning
    ? Math.max(0, (secondsRemaining / WARNING_SECONDS) * 100)
    : 0;

  function staySignedIn() {
    if (isSigningOutRef.current) return;
    lastActivityRef.current = Date.now();
    setSecondsRemaining(null);
    setSignOutFailed(false);
  }

  return (
    <aside
      className={`idle-session-notice ${signOutFailed ? "is-error" : ""}`}
      role={signOutFailed ? "alert" : "status"}
      aria-live={signOutFailed ? "assertive" : "polite"}
    >
      {signOutFailed ? (
        <ShieldAlert size={19} aria-hidden="true" />
      ) : (
        <Clock3 size={19} aria-hidden="true" />
      )}

      <div className="idle-session-copy">
        <strong>{signOutFailed ? "Automatic sign-out failed" : "Session ending soon"}</strong>
        <p>
          {signOutFailed
            ? "Check your connection. Select Stay signed in or sign out manually."
            : "You will be signed out after two minutes without activity."}
        </p>
        {isWarning && (
          <span className="idle-session-countdown" aria-live="off">
            Signing out in <time>{formatCountdown(secondsRemaining)}</time>
          </span>
        )}
      </div>

      <button type="button" onClick={staySignedIn}>
        Stay signed in
      </button>

      {isWarning && (
        <span
          className="idle-session-progress"
          aria-hidden="true"
          style={{ width: `${progress}%` }}
        />
      )}
    </aside>
  );
}

export default IdleSessionTimeout;
