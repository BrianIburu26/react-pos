import { LockKeyhole } from "lucide-react";

function SettingsSecurityCard() {
  return (
    <section
      className="settings-card settings-security-card"
      aria-labelledby="settings-security-title"
    >
      <span className="settings-card-icon">
        <LockKeyhole size={19} aria-hidden="true" />
      </span>
      <div>
        <h2 id="settings-security-title">Account security</h2>
        <p>
          Sign-in email and password changes will be connected to Supabase Auth.
          That keeps credential changes verified and secure.
        </p>
        <span className="settings-status">
          Available after authentication setup
        </span>
      </div>
    </section>
  );
}

export default SettingsSecurityCard;
