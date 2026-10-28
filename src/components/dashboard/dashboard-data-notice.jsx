import { AlertTriangle, X } from "lucide-react";

function DashboardDataNotice({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="dashboard-data-notice" role="alert">
      <AlertTriangle size={18} aria-hidden="true" />
      <p>{message}</p>
      <button type="button" aria-label="Dismiss message" onClick={onDismiss}>
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

export default DashboardDataNotice;
