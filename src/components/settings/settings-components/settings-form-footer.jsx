import { Check, Save } from "lucide-react";

function SettingsFormFooter({ saved }) {
  return (
    <div className="settings-form-footer">
      {saved && (
        <p className="settings-saved-message" role="status">
          <Check size={16} aria-hidden="true" />
          Workspace settings saved.
        </p>
      )}
      <button className="settings-save-button" type="submit">
        <Save size={17} aria-hidden="true" />
        Save settings
      </button>
    </div>
  );
}

export default SettingsFormFooter;
