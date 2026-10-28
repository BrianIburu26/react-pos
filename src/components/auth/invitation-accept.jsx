import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/auth-context.js";
import { LockKeyhole, Store } from "lucide-react";
import "./sign-in.css";

function InvitationAccept() {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const [status, setStatus] = useState("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [inviteTokens] = useState(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    return {
      accessToken: params.get("access_token"),
      refreshToken: params.get("refresh_token"),
      error: params.get("error_description"),
    };
  });
  const acceptRequest = useRef(null);

  useEffect(() => {
    let active = true;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (inviteTokens.error || !inviteTokens.accessToken || !inviteTokens.refreshToken) {
      setMessage(inviteTokens.error || "This invitation link is incomplete or expired. Ask your workspace owner to send a new one.");
      setStatus("error");
      return () => { active = false; };
    }

    if (!acceptRequest.current) {
      acceptRequest.current = fetch("/api/auth/accept-invitation", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: inviteTokens.accessToken, refreshToken: inviteTokens.refreshToken }),
      }).then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "We could not open this invitation.");
        await refreshSession();
        return result;
      });
    }
    acceptRequest.current
      .then(() => { if (active) setStatus("ready"); })
      .catch((error) => {
        if (active) { setMessage(error.message); setStatus("error"); }
      });

    return () => { active = false; };
  }, [inviteTokens, refreshSession]);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }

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
      setMessage(error.message);
    }
  }

  return (
    <main className="sign-in-section invitation-accept-page">
      <div className="sign-in-brand"><span className="sign-in-logo"><Store size={21} /></span><span>Counter POS</span></div>
      <div className="sign-in-intro">
        <p className="sign-in-eyebrow">TEAM INVITATION</p>
        <h2>{status === "ready" ? "Set your password" : status === "checking" ? "Checking invitation" : "Invitation unavailable"}</h2>
        <p>{status === "ready" ? "Create a password to finish joining this workspace." : status === "checking" ? "We’re securely confirming your invite link." : "Ask your workspace owner to send you a fresh invitation."}</p>
      </div>

      {status === "ready" && (
        <form onSubmit={handleSubmit}>
          <label htmlFor="invite-password">Password</label>
          <input id="invite-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
          <label htmlFor="invite-confirm-password">Confirm password</label>
          <input id="invite-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required />
          <p className="invitation-password-hint"><LockKeyhole size={15} /> At least 8 characters, including uppercase, lowercase, a number, and a symbol.</p>
          <button className="sign-in-submit" type="submit">Save password and continue</button>
        </form>
      )}

      {message && <p className="sign-in-message" role="alert">{message}</p>}
      {status === "error" && <button className="auth-switch" type="button" onClick={() => navigate("/login", { replace: true })}>Return to sign in</button>}
    </main>
  );
}

export default InvitationAccept;
