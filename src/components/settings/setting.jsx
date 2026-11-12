import { useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import DashboardDataNotice from "../dashboard/dashboard-data-notice.jsx";
import SettingsBusinessProfile from "./settings-components/settings-business-profile";
import SettingsFormFooter from "./settings-components/settings-form-footer";
import SettingsHeading from "./settings-components/settings-heading";
import SettingsReceiptPreferences from "./settings-components/settings-receipt-preferences";
import SettingsSecurityCard from "./settings-components/settings-security-card";

function SettingsForm({ businessSettings, updateBusinessSettings }) {
  const [businessName, setBusinessName] = useState(businessSettings.businessName);
  const [businessEmail, setBusinessEmail] = useState(businessSettings.businessEmail);
  const [businessPhone, setBusinessPhone] = useState(businessSettings.businessPhone);
  const [receiptWidth, setReceiptWidth] = useState(businessSettings.receiptWidth);
  const [includeContact, setIncludeContact] = useState(businessSettings.includeContact);
  const [saved, setSaved] = useState(false);
  const [securityNotice, setSecurityNotice] = useState(null);

  async function handleSave(event) {
    event.preventDefault();
    const didSave = await updateBusinessSettings({
      businessName: businessName.trim(),
      businessEmail: businessEmail.trim(),
      businessPhone: businessPhone.trim(),
      receiptWidth,
      includeContact,
    });
    setSaved(Boolean(didSave));
  }

  function handleChange(setter) {
    return (event) => {
      setter(event.target.value);
      setSaved(false);
    };
  }

  function handleReceiptWidthChange(value) {
    setReceiptWidth(value);
    setSaved(false);
  }

  function handleIncludeContactChange(value) {
    setIncludeContact(value);
    setSaved(false);
  }

  return (
    <section className="dashboard-panel settings-panel">
      <DashboardDataNotice
        message={securityNotice?.message}
        variant={securityNotice?.variant}
        onDismiss={() => setSecurityNotice(null)}
      />

      <SettingsHeading />

      <form className="settings-form" onSubmit={handleSave}>
        <SettingsBusinessProfile
          businessName={businessName}
          businessEmail={businessEmail}
          businessPhone={businessPhone}
          onBusinessNameChange={handleChange(setBusinessName)}
          onBusinessEmailChange={handleChange(setBusinessEmail)}
          onBusinessPhoneChange={handleChange(setBusinessPhone)}
        />

        <SettingsReceiptPreferences
          receiptWidth={receiptWidth}
          includeContact={includeContact}
          onReceiptWidthChange={handleReceiptWidthChange}
          onIncludeContactChange={handleIncludeContactChange}
        />

        <SettingsFormFooter saved={saved} />
      </form>

      <SettingsSecurityCard onNotice={setSecurityNotice} />
    </section>
  );
}

function PersonalSettings() {
  const [securityNotice, setSecurityNotice] = useState(null);
  return (
    <section className="dashboard-panel settings-panel">
      <DashboardDataNotice
        message={securityNotice?.message}
        variant={securityNotice?.variant}
        onDismiss={() => setSecurityNotice(null)}
      />
      <header className="settings-heading"><div><h1>My settings</h1></div></header>
      <SettingsSecurityCard onNotice={setSecurityNotice} />
    </section>
  );
}

function Settings() {
  const { businessSettings, updateBusinessSettings, isWorkspaceLoading, workspaceBusiness } = usePosData();
  if (!["owner", "admin"].includes(workspaceBusiness?.role)) return <PersonalSettings />;

  return (
    <SettingsForm
      key={isWorkspaceLoading ? "settings-loading" : "settings-loaded"}
      businessSettings={businessSettings}
      updateBusinessSettings={updateBusinessSettings}
    />
  );
}

export default Settings;
