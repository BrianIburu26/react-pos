import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, KeyRound, LoaderCircle, Store } from "lucide-react";
import { useAuth } from "../../auth/auth-context.js";
import "./invitation-accept.css";

function readInvitationParams() {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.slice(1));

  return {
    accessToken: hash.get("access_token") || query.get("access_token"),
    refreshToken: hash.get("refresh_token") || query.get("refresh_token"),
    tokenHash: query.get("token_hash") || hash.get("token_hash"),
    type: query.get("type") || hash.get("type"),
    error: query.get("error_description") || hash.get("error_description"),
  };
}

const passwordRules = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "An uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "A lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "A number", test: (value) => /[0-9]/.test(value) },
  { label: "A symbol", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

function InvitationAccept() {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const [invitation] = useState(readInvitationParams);
  const [status, setStatus] = useState("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const acceptanceRequest = useRef(null);

  useEffect(() => {
    let isCurrent = true;
    window.history.replaceState(null, "", window.location.pathname);

    if (invitation.error || (!invitation.tokenHash && !(invitation.accessToken && invitation.refreshToken))) {
      setMessage("This invitation link is incomplete or has expired. Ask your workspace owner to send a new one.");
      setStatus("error");
      return () => { isCurrent = false; };
    }

    if (!acceptanceRequest.current) {
      const body = invitation.tokenHash
        ? { tokenHash: invitation.tokenHash, type: invitation.type || "invite" }
        : { accessToken: invitation.accessToken, refreshToken: invitation.refreshToken };

      acceptanceRequest.current = fetch("/api/auth/accept-invitation", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "We could not verify this invitation.");
        return result;
      });
    }

    acceptanceRequest.current
      .then(() => { if (isCurrent) setStatus("ready"); })
      .catch((error) => {
        if (isCurrent) {
          setMessage(error.message || "We could not verify this invitation.");
          setStatus("error");
        }
      });

    return () => { isCurrent = false; };
  }, [invitation]);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    if (passwordRules.some((rule) => !rule.test(password))) {
      setMessage("Choose a password that meets every requirement below.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/auth/set-invitation-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "We could not save your password.");
      await refreshSession();
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error.message || "We could not save your password.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="invite-page">
      <section className="invite-card" aria-labelledby="invite-title">
        <div className="invite-brand">
          <span className="invite-brand-mark"><Store size={21} aria-hidden="true" /></span>
          <span>Counter <strong>POS</strong></span>
        </div>

        <div className="invite-heading">
          <p className="invite-eyebrow">TEAM INVITATION</p>
          <h1 id="invite-title">
            {status === "checking" ? "Checking your invitation" : status === "ready" ? "Set up your access" : "Invitation unavailable"}
          </h1>
          <p>
            {status === "checking"
              ? "We’re confirming your secure invite link. This will only take a moment."
              : status === "ready"
                ? "Choose a password to finish joining your workspace."
                : "This invitation can’t be used right now. Ask your workspace owner to send a fresh link."}
          </p>
        </div>

        {status === "checking" && (
          <div className="invite-status-card" role="status">
            <LoaderCircle className="invite-spinner" size={22} aria-hidden="true" />
            <span>Verifying invitation…</span>
          </div>
        )}

        {status === "ready" && (
          <form className="invite-form" onSubmit={handleSubmit}>
            <label htmlFor="invite-password">Create password</label>
            <div className="invite-password-field">
              <KeyRound size={18} aria-hidden="true" />
              <input
                id="invite-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)}>
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>

            <label htmlFor="invite-confirm-password">Confirm password</label>
            <div className="invite-password-field">
              <KeyRound size={18} aria-hidden="true" />
              <input
                id="invite-confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
              <span className="invite-password-spacer" aria-hidden="true" />
            </div>

            <ul className="invite-password-rules" aria-label="Password requirements">
              {passwordRules.map((rule) => (
                <li className={rule.test(password) ? "is-met" : ""} key={rule.label}>
                  <span aria-hidden="true">{rule.test(password) ? "✓" : "·"}</span>{rule.label}
                </li>
              ))}
            </ul>

            {message && <p className="invite-message is-error" role="alert"><AlertCircle size={17} />{message}</p>}
            <button className="invite-submit" type="submit" disabled={isSaving}>
              {isSaving ? "Saving password…" : "Save password and continue"}
            </button>
          </form>
        )}

        {status === "error" && (
          <>
            <div className="invite-message is-error" role="alert"><AlertCircle size={18} />{message}</div>
            <button className="invite-return-button" type="button" onClick={() => navigate("/login", { replace: true })}>
              Return to sign in
            </button>
          </>
        )}

        <p className="invite-footer">Secure access for your Counter POS workspace</p>
      </section>
    </main>
  );
}

export default InvitationAccept;
