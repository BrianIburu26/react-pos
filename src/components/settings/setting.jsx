import { useState } from "react";
import {
  Building2,
  Check,
  LockKeyhole,
  ReceiptText,
  Save,
  ShieldCheck,
} from "lucide-react";
import usePosData from "../../contexts/use-pos-data";

function Settings() {
  const { businessSettings, updateBusinessSettings } = usePosData();
  const [businessName, setBusinessName] = useState(
    businessSettings.businessName,
  );
  const [businessEmail, setBusinessEmail] = useState(
    businessSettings.businessEmail,
  );
  const [businessPhone, setBusinessPhone] = useState(
    businessSettings.businessPhone,
  );
  const [receiptWidth, setReceiptWidth] = useState(
    businessSettings.receiptWidth,
  );
  const [includeContact, setIncludeContact] = useState(
    businessSettings.includeContact,
  );
  const [saved, setSaved] = useState(false);

  function handleSave(event) {
    event.preventDefault();
    updateBusinessSettings({
      businessName: businessName.trim(),
      businessEmail: businessEmail.trim(),
      businessPhone: businessPhone.trim(),
      receiptWidth,
      includeContact,
    });
    setSaved(true);
  }

  function handleChange(setter) {
    return (event) => {
      setter(event.target.value);
      setSaved(false);
    };
  }

  return (
    <section className="dashboard-panel settings-panel">
      <header className="settings-heading">
        <div>
          <p className="settings-eyebrow">WORKSPACE PREFERENCES</p>
          <h1>Settings</h1>
          <p>Set up your business details and receipt preferences.</p>
        </div>
      </header>

      <div className="settings-preview-note" role="note">
        <ShieldCheck size={18} aria-hidden="true" />
        <p>
          Settings are shared across the app during this visit. Refreshing the
          page resets this demo until we connect the database.
        </p>
      </div>

      <form className="settings-form" onSubmit={handleSave}>
        <section
          className="settings-card"
          aria-labelledby="settings-business-title"
        >
          <div className="settings-card-heading">
            <span className="settings-card-icon">
              <Building2 size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 id="settings-business-title">Business profile</h2>
              <p>
                Contact details printed on receipts and used in your workspace.
              </p>
            </div>
          </div>

          <div className="settings-fields-grid">
            <label>
              Business name
              <input
                value={businessName}
                onChange={handleChange(setBusinessName)}
                placeholder="e.g. Brayo Electronics"
                required
              />
            </label>
            <label>
              Business email
              <input
                type="email"
                value={businessEmail}
                onChange={handleChange(setBusinessEmail)}
                placeholder="you@business.com"
              />
            </label>
            <label>
              Business phone
              <input
                type="tel"
                value={businessPhone}
                onChange={handleChange(setBusinessPhone)}
                placeholder="+254 7XX XXX XXX"
              />
            </label>
          </div>
        </section>

        <section
          className="settings-card"
          aria-labelledby="settings-receipt-title"
        >
          <div className="settings-card-heading">
            <span className="settings-card-icon">
              <ReceiptText size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 id="settings-receipt-title">Receipt preferences</h2>
              <p>
                Choose the paper width and contact details for printed receipts.
              </p>
            </div>
          </div>

          <fieldset className="settings-receipt-options">
            <legend>Receipt paper width</legend>
            {[
              { value: "58mm", description: "Compact thermal printer" },
              { value: "80mm", description: "Standard thermal printer" },
            ].map((option) => (
              <label className="settings-choice" key={option.value}>
                <input
                  type="radio"
                  name="receipt-width"
                  value={option.value}
                  checked={receiptWidth === option.value}
                  onChange={() => {
                    setReceiptWidth(option.value);
                    setSaved(false);
                  }}
                />
                <span>
                  <strong>{option.value}</strong>
                  <small>{option.description}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <label className="settings-checkbox">
            <input
              type="checkbox"
              checked={includeContact}
              onChange={(event) => {
                setIncludeContact(event.target.checked);
                setSaved(false);
              }}
            />
            <span>Show business contact details on receipts</span>
          </label>
        </section>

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
              Sign-in email and password changes will be connected to Supabase
              Auth. That keeps credential changes verified and secure.
            </p>
            <span className="settings-status">
              Available after authentication setup
            </span>
          </div>
        </section>

        <div className="settings-form-footer">
          {saved && (
            <p className="settings-saved-message" role="status">
              <Check size={16} aria-hidden="true" />
              Settings saved for this visit. They reset when you refresh.
            </p>
          )}
          <button className="settings-save-button" type="submit">
            <Save size={17} aria-hidden="true" />
            Save settings
          </button>
        </div>
      </form>
    </section>
  );
}

export default Settings;
