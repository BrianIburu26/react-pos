import { Building2 } from "lucide-react";

function SettingsBusinessProfile({
  businessName,
  businessEmail,
  businessPhone,
  onBusinessNameChange,
  onBusinessEmailChange,
  onBusinessPhoneChange,
}) {
  return (
    <section className="settings-card" aria-labelledby="settings-business-title">
      <div className="settings-card-heading">
        <span className="settings-card-icon">
          <Building2 size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 id="settings-business-title">Business profile</h2>
          <p>Contact details printed on receipts and used in your workspace.</p>
        </div>
      </div>

      <div className="settings-fields-grid">
        <label>
          Business name
          <input
            value={businessName}
            onChange={onBusinessNameChange}
            placeholder="e.g. Brayo Electronics"
            required
          />
        </label>
        <label>
          Business email
          <input
            type="email"
            value={businessEmail}
            onChange={onBusinessEmailChange}
            placeholder="you@business.com"
          />
        </label>
        <label>
          Business phone
          <input
            type="tel"
            value={businessPhone}
            onChange={onBusinessPhoneChange}
            placeholder="+254 7XX XXX XXX"
          />
        </label>
      </div>
    </section>
  );
}

export default SettingsBusinessProfile;
