import { useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import SettingsBusinessProfile from "./settings-components/settings-business-profile";
import SettingsFormFooter from "./settings-components/settings-form-footer";
import SettingsHeading from "./settings-components/settings-heading";
import SettingsPreviewNote from "./settings-components/settings-preview-note";
import SettingsReceiptPreferences from "./settings-components/settings-receipt-preferences";
import SettingsSecurityCard from "./settings-components/settings-security-card";

function Settings() {
  const { businessSettings, updateBusinessSettings } = usePosData();
  const [businessName, setBusinessName] = useState(businessSettings.businessName);
  const [businessEmail, setBusinessEmail] = useState(businessSettings.businessEmail);
  const [businessPhone, setBusinessPhone] = useState(businessSettings.businessPhone);
  const [receiptWidth, setReceiptWidth] = useState(businessSettings.receiptWidth);
  const [includeContact, setIncludeContact] = useState(businessSettings.includeContact);
  const [saved, setSaved] = useState(false);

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
      <SettingsHeading />
      <SettingsPreviewNote />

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

        <SettingsSecurityCard />
        <SettingsFormFooter saved={saved} />
      </form>
    </section>
  );
}

export default Settings;
