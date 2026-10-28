import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, LockKeyhole, Mail, X } from "lucide-react";
import { changeAccountPassword, updateAccountEmail } from "../../../api/auth-security.js";

const passwordRules = [
  (value) => value.length >= 8,
  (value) => /[A-Z]/.test(value),
  (value) => /[a-z]/.test(value),
  (value) => /[0-9]/.test(value),
  (value) => /[^A-Za-z0-9]/.test(value),
];

function SettingsSecurityDialog({ currentEmail, onClose, onNotice }) {
  const [activeTab, setActiveTab] = useState("email");
  const [newEmail, setNewEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape" && !isSaving) onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose, isSaving]);

  async function handleEmailSubmit(event) {
    event.preventDefault();
    if (newEmail.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) {
      onNotice({ message: "The new email addresses do not match.", variant: "error" });
      return;
    }
    setIsSaving(true);
    try {
      const result = await updateAccountEmail(newEmail);
      setNewEmail("");
      setConfirmEmail("");
      onNotice({ message: result.message, variant: "success" });
    } catch (error) {
      onNotice({ message: error.message, variant: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    if (passwordRules.some((rule) => !rule(newPassword))) {
      onNotice({ message: "Your new password must meet all five password requirements.", variant: "error" });
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotice({ message: "The new passwords do not match.", variant: "error" });
      return;
    }

    setIsSaving(true);
    try {
      const result = await changeAccountPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onNotice({ message: result.message, variant: "success" });
    } catch (error) {
      onNotice({ message: error.message, variant: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="security-drawer-backdrop" role="presentation" onClick={isSaving ? undefined : onClose}>
      <aside
        className="security-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="security-drawer-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="security-drawer-header">
          <span className="security-drawer-icon"><LockKeyhole size={20} aria-hidden="true" /></span>
          <div>
            <p>ACCOUNT PROTECTION</p>
            <h2 id="security-drawer-title">Account security</h2>
            <span>Update the credentials you use to sign in.</span>
          </div>
          <button className="security-drawer-close" type="button" onClick={onClose} aria-label="Close account security" disabled={isSaving}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="security-drawer-body">
          <div className="security-current-email">
            <Mail size={17} aria-hidden="true" />
            <span>Current sign-in email</span>
            <strong>{currentEmail || "Not available"}</strong>
          </div>

          <div className="security-drawer-tabs" role="tablist" aria-label="Account security options">
            <button type="button" role="tab" aria-selected={activeTab === "email"} className={activeTab === "email" ? "active" : ""} onClick={() => setActiveTab("email")}>
              Change email
            </button>
            <button type="button" role="tab" aria-selected={activeTab === "password"} className={activeTab === "password" ? "active" : ""} onClick={() => setActiveTab("password")}>
              Change password
            </button>
          </div>

          {activeTab === "email" ? (
            <form className="security-form" onSubmit={handleEmailSubmit}>
              <p>Supabase will send a confirmation link before your sign-in email changes.</p>
              <label>
                New email address
                <input type="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} autoComplete="email" required />
              </label>
              <label>
                Confirm new email address
                <input type="email" value={confirmEmail} onChange={(event) => setConfirmEmail(event.target.value)} autoComplete="email" required />
              </label>
              <button className="security-submit" type="submit" disabled={isSaving}>
                <Mail size={17} aria-hidden="true" /> {isSaving ? "Sending confirmation…" : "Send confirmation"}
              </button>
            </form>
          ) : (
            <form className="security-form" onSubmit={handlePasswordSubmit}>
              <p>Confirm your current password, then choose a strong replacement.</p>
              <label>
                Current password
                <span className="security-password-field">
                  <input type={showPasswords ? "text" : "password"} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required />
                  <button type="button" aria-label={showPasswords ? "Hide passwords" : "Show passwords"} onClick={() => setShowPasswords((shown) => !shown)}>
                    {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>
              <label>
                New password
                <input type={showPasswords ? "text" : "password"} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" required />
              </label>
              <label>
                Confirm new password
                <input type={showPasswords ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" required />
              </label>
              <ul className="security-password-rules" aria-label="Password requirements">
                <li className={passwordRules[0](newPassword) ? "passed" : ""}>At least 8 characters</li>
                <li className={passwordRules[1](newPassword) ? "passed" : ""}>An uppercase letter</li>
                <li className={passwordRules[2](newPassword) ? "passed" : ""}>A lowercase letter</li>
                <li className={passwordRules[3](newPassword) ? "passed" : ""}>A number</li>
                <li className={passwordRules[4](newPassword) ? "passed" : ""}>A symbol</li>
              </ul>
              <button className="security-submit" type="submit" disabled={isSaving}>
                <KeyRound size={17} aria-hidden="true" /> {isSaving ? "Updating password…" : "Update password"}
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}

export default SettingsSecurityDialog;
