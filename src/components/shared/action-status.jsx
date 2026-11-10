import { useEffect } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, X } from "lucide-react";

const variants = {
  pending: {
    Icon: LoaderCircle,
    border: "tw:border-s-blue-600",
    icon: "tw:text-blue-600 tw:motion-safe:animate-spin",
  },
  success: {
    Icon: CheckCircle2,
    border: "tw:border-s-emerald-600",
    icon: "tw:text-emerald-600",
  },
  error: {
    Icon: AlertCircle,
    border: "tw:border-s-red-500",
    icon: "tw:text-red-500",
  },
};

export function ActionStatus({ notice, setNotice }) {
  useEffect(() => {
    if (notice?.type !== "success") return;

    const timer = window.setTimeout(() => setNotice((current) => current === notice ? null : current), 4500);
    return () => window.clearTimeout(timer);
  }, [notice, setNotice]);

  if (!notice) return null;

  const { Icon, border, icon } = variants[notice.type];

  return (
    <aside
      className={[
        "tw:fixed tw:end-4 tw:bottom-4 tw:z-[1000]",
        "tw:flex tw:w-max tw:max-w-[min(26rem,calc(100vw_-_2rem))]",
        "tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-solid",
        "tw:border-brayo-border tw:border-s-4 tw:bg-brayo-surface",
        "tw:px-4 tw:py-3 tw:text-sm tw:text-brayo-ink tw:shadow-lg",
        border,
      ].join(" ")}
    >
      <Icon size={18} aria-hidden="true" className={`tw:shrink-0 ${icon}`} />

      <span role={notice.type === "error" ? "alert" : "status"}>
        {notice.message}
      </span>

      {notice.type !== "pending" && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => setNotice(null)}
          className="tw:ms-auto tw:grid tw:size-8 tw:shrink-0 tw:cursor-pointer tw:place-items-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-brayo-primary"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </aside>
  );
}
