import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, KeyRound, LoaderCircle, Store } from "lucide-react";
import { useAuth } from "../../auth/auth-context.js";
import Button from "../shared/button.jsx";
import StatusCard from "../shared/status-card.jsx";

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
  const invalidInvitation = Boolean(invitation.error || (!invitation.tokenHash && !(invitation.accessToken && invitation.refreshToken)));
  const [status, setStatus] = useState(invalidInvitation ? "error" : "checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(
    invalidInvitation ? "This invitation link is incomplete or has expired. Ask your workspace owner to send a new one." : "",
  );
  const [isSaving, setIsSaving] = useState(false);
  const acceptanceRequest = useRef(null);

  useEffect(() => {
    let isCurrent = true;
    window.history.replaceState(null, "", window.location.pathname);

    if (invalidInvitation) return;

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
  }, [invalidInvitation, invitation]);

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
    <div className="tw:grid tw:min-h-dvh tw:place-items-center tw:bg-brayo-page tw:px-4 tw:py-8">
      <StatusCard className="tw:max-w-lg" aria-labelledby="invite-title">
        <div className="tw:mb-6 tw:flex tw:items-center tw:gap-3 tw:text-left tw:font-semibold">
          <span className="tw:grid tw:size-11 tw:place-items-center tw:rounded-xl tw:bg-brayo-primary tw:text-white"><Store size={21} aria-hidden="true" /></span>
          <span>Counter <strong>POS</strong></span>
        </div>

        <div className="tw:mb-6 tw:text-left">
          <p className="tw:mt-0 tw:mb-2 tw:text-xs tw:font-bold tw:tracking-widest tw:text-brayo-muted">TEAM INVITATION</p>
          <h1 id="invite-title" className="tw:my-2 tw:text-2xl tw:font-bold">
            {status === "checking" ? "Checking your invitation" : status === "ready" ? "Set up your access" : "Invitation unavailable"}
          </h1>
          <p className="tw:m-0 tw:text-sm tw:leading-relaxed tw:text-brayo-muted">
            {status === "checking"
              ? "We’re confirming your secure invite link. This will only take a moment."
              : status === "ready"
                ? "Choose a password to finish joining your workspace."
                : "This invitation can’t be used right now. Ask your workspace owner to send a fresh link."}
          </p>
        </div>

        {status === "checking" && (
          <div className="tw:flex tw:items-center tw:gap-3 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:p-4 tw:text-sm tw:text-brayo-muted" role="status">
            <LoaderCircle className="tw:shrink-0 tw:motion-safe:animate-spin" size={22} aria-hidden="true" />
            <span>Verifying invitation…</span>
          </div>
        )}

        {status === "ready" && (
          <form className="tw:grid tw:gap-2.5 tw:text-left" onSubmit={handleSubmit}>
            <label className="tw:text-sm tw:font-semibold" htmlFor="invite-password">Create password</label>
            <div className="tw:grid tw:grid-cols-[auto_minmax(0,1fr)_auto] tw:items-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:px-3 tw:text-brayo-muted tw:focus-within:border-brayo-primary">
              <KeyRound size={18} aria-hidden="true" />
              <input
                className="tw:min-h-11 tw:w-full tw:min-w-0 tw:border-0 tw:bg-transparent tw:text-base tw:text-brayo-ink tw:focus:outline-none"
                id="invite-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button className="tw:grid tw:size-9 tw:cursor-pointer tw:place-items-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-brayo-ink tw:focus-visible:outline-2" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)}>
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>

            <label className="tw:text-sm tw:font-semibold" htmlFor="invite-confirm-password">Confirm password</label>
            <div className="tw:grid tw:grid-cols-[auto_minmax(0,1fr)_auto] tw:items-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:px-3 tw:text-brayo-muted tw:focus-within:border-brayo-primary">
              <KeyRound size={18} aria-hidden="true" />
              <input
                className="tw:min-h-11 tw:w-full tw:min-w-0 tw:border-0 tw:bg-transparent tw:text-base tw:text-brayo-ink tw:focus:outline-none"
                id="invite-confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
              <span className="tw:w-9" aria-hidden="true" />
            </div>

            <ul className="tw:my-2 tw:grid tw:list-none tw:gap-1 tw:p-0 tw:text-sm tw:text-brayo-muted" aria-label="Password requirements">
              {passwordRules.map((rule) => (
                <li className={rule.test(password) ? "tw:flex tw:gap-2 tw:font-semibold tw:text-brayo-ink" : "tw:flex tw:gap-2"} key={rule.label}>
                  <span aria-hidden="true">{rule.test(password) ? "✓" : "·"}</span>{rule.label}
                </li>
              ))}
            </ul>

            {message && <p className="tw:flex tw:items-start tw:gap-2 tw:rounded-lg tw:bg-red-100 tw:p-3 tw:text-left tw:text-sm tw:text-red-900 tw:[&_svg]:shrink-0" role="alert"><AlertCircle size={17} />{message}</p>}
            <Button variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? "Saving password…" : "Save password and continue"}
            </Button>
          </form>
        )}

        {status === "error" && (
          <>
            <div className="tw:flex tw:items-start tw:gap-2 tw:rounded-lg tw:bg-red-100 tw:p-3 tw:text-left tw:text-sm tw:text-red-900 tw:[&_svg]:shrink-0" role="alert"><AlertCircle size={18} />{message}</div>
            <Button className="tw:mt-3 tw:w-full" onClick={() => navigate("/login", { replace: true })}>
              Return to sign in
            </Button>
          </>
        )}

        <p className="tw:mt-6 tw:mb-0 tw:text-xs tw:text-brayo-muted">Secure access for your Counter POS workspace</p>
      </StatusCard>
    </div>
  );
}

export default InvitationAccept;
