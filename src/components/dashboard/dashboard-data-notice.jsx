import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

const NOTICE_DURATION_MS = 5_000;

function DashboardDataNotice({ message, variant = "error", onDismiss }) {
  useEffect(() => {
    if (!message) return undefined;
    const timeoutId = window.setTimeout(() => onDismiss?.(), NOTICE_DURATION_MS);
    return () => window.clearTimeout(timeoutId);
  }, [message, onDismiss]);

  if (!message) return null;

  const isSuccess = variant === "success";
  const NoticeIcon = isSuccess ? CheckCircle2 : AlertTriangle;

  return (
    <div className={"dashboard-data-notice " + (isSuccess ? "is-success" : "is-error")} role={isSuccess ? "status" : "alert"}>
      <NoticeIcon size={18} aria-hidden="true" />
      <p>{message}</p>
      <button type="button" aria-label="Dismiss message" onClick={onDismiss}>
        <X size={17} aria-hidden="true" />
      </button>
      <span className="dashboard-notice-countdown" aria-hidden="true" />
    </div>
  );
}

export default DashboardDataNotice;
