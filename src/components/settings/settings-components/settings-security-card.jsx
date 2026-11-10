import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { useAuth } from "../../../auth/auth-context.js";
import SettingsSecurityDialog from "./settings-security-dialog.jsx";

function SettingsSecurityCard({ onNotice }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <section className="settings-card settings-security-card" aria-labelledby="settings-security-title">
        <span className="settings-card-icon">
          <LockKeyhole size={19} aria-hidden="true" />
        </span>
        <div className="settings-security-copy">
          <h2 id="settings-security-title">Account security</h2>
          <p>Change the email address or password you use to sign in.</p>
          <span className="settings-status">{user?.email || "Signed-in account"}</span>
        </div>
        <button className="settings-security-open tw:min-h-10 tw:max-[600px]:w-full tw:max-[600px]:min-h-11" type="button" onClick={() => setIsOpen(true)}>
          Manage security
        </button>
      </section>

      {isOpen && (
        <SettingsSecurityDialog
          currentEmail={user?.email}
          onClose={() => setIsOpen(false)}
          onNotice={onNotice}
        />
      )}
    </>
  );
}

export default SettingsSecurityCard;
