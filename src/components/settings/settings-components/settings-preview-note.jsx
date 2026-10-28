import { ShieldCheck } from "lucide-react";

function SettingsPreviewNote() {
  return (
    <div className="settings-preview-note" role="note">
      <ShieldCheck size={18} aria-hidden="true" />
      <p>
        Settings are shared across the app during this visit. Refreshing the
        page resets this demo until we connect the database.
      </p>
    </div>
  );
}

export default SettingsPreviewNote;
