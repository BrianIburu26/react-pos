import {
  BellRing,
  Check,
  Clock3,
  LoaderCircle,
  MessageSquareText,
  RefreshCw,
  X,
} from "lucide-react";

function formatDate(value) {
  if (!value) return "Just now";

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function AdminNotifications({
  applications,
  error,
  isLoading,
  lastUpdated,
  newProjectIds,
  onRefresh,
  onReview,
  onView,
  busyId,
}) {
  const pendingCount = applications.length;
  const newProjectCount = newProjectIds.length;
  const isInitialLoad = isLoading && !lastUpdated;

  return (
    <section className="admin-queue-card tw:overflow-hidden" aria-labelledby="admin-notifications-title">
      <div className="tw:flex tw:flex-col tw:items-start tw:justify-between tw:gap-4 tw:p-5 tw:sm:flex-row">
        <div className="tw:flex tw:items-start tw:gap-3">
          <span className="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-[color-mix(in_srgb,var(--pos-teal)_13%,var(--pos-surface))] tw:text-[var(--pos-teal-dark)]" aria-hidden="true">
            <BellRing size={21} />
          </span>
          <div>
            <p className="admin-eyebrow">PROJECT INBOX</p>
            <h2 id="admin-notifications-title" className="tw:m-0 tw:text-xl tw:font-bold tw:text-brayo-ink">Incoming requests</h2>
            <p className="tw:mt-1 tw:mb-0 tw:text-sm tw:text-brayo-muted">Every workspace request arrives as a message for your review.</p>
          </div>
        </div>
        <button
          className="tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:justify-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary tw:disabled:cursor-not-allowed tw:disabled:opacity-60"
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCw size={16} className={isLoading ? "tw:motion-safe:animate-spin" : ""} aria-hidden="true" />
          {isLoading ? "Checking…" : "Check now"}
        </button>
      </div>

      <div className="tw:mx-5 tw:flex tw:flex-wrap tw:items-center tw:gap-x-3 tw:gap-y-1 tw:rounded-xl tw:border tw:border-amber-200 tw:bg-amber-50 tw:px-3.5 tw:py-3 tw:text-amber-950" role="status">
        <span className={(pendingCount ? "tw:bg-amber-400 tw:text-amber-950" : "tw:bg-amber-100 tw:text-amber-800") + " tw:grid tw:size-6 tw:place-items-center tw:rounded-full tw:text-xs tw:font-extrabold"}>
          {pendingCount}
        </span>
        <p className="tw:m-0 tw:text-sm tw:font-semibold">
          {pendingCount === 1 ? "project message is waiting for you." : "project messages are waiting for you."}
        </p>
        {newProjectCount > 0 && (
          <span className="tw:rounded-full tw:bg-amber-200 tw:px-2 tw:py-0.5 tw:text-xs tw:font-bold tw:text-amber-950">
            {newProjectCount === 1 ? "1 new request" : `${newProjectCount} new requests`}
          </span>
        )}
        <small className="tw:ms-auto tw:text-xs tw:text-amber-800">
          {lastUpdated ? `Last checked ${formatDate(lastUpdated)}.` : "Checking for requests…"}
        </small>
      </div>

      {isInitialLoad ? (
        <div className="tw:flex tw:min-h-52 tw:items-center tw:justify-center tw:gap-3 tw:px-5 tw:py-9 tw:text-sm tw:text-brayo-muted" role="status">
          <LoaderCircle size={20} className="tw:motion-safe:animate-spin" aria-hidden="true" />
          Checking incoming projects…
        </div>
      ) : error ? (
        <div className="tw:flex tw:min-h-52 tw:items-start tw:justify-center tw:gap-3 tw:px-5 tw:py-9 tw:text-sm tw:text-brayo-muted" role="alert">
          <BellRing size={21} className="tw:shrink-0 tw:text-[var(--pos-teal)]" aria-hidden="true" />
          <div>
            <strong className="tw:text-brayo-ink">Could not check incoming projects</strong>
            <p className="tw:my-1.5">{error}</p>
            <button className="tw:min-h-10 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary" type="button" onClick={onRefresh}>Try again</button>
          </div>
        </div>
      ) : pendingCount === 0 ? (
        <div className="tw:grid tw:min-h-52 tw:place-items-center tw:gap-2 tw:px-5 tw:py-9 tw:text-center">
          <span className="tw:grid tw:size-11 tw:place-items-center tw:rounded-full tw:bg-emerald-100 tw:text-xl tw:font-bold tw:text-emerald-800" aria-hidden="true">✓</span>
          <h3 className="tw:m-0 tw:text-base tw:font-bold tw:text-brayo-ink">You are all caught up</h3>
          <p className="tw:m-0 tw:text-sm tw:text-brayo-muted">New business project requests will appear here automatically.</p>
        </div>
      ) : (
        <ol className="tw:m-0 tw:grid tw:list-none tw:gap-3 tw:p-5" aria-label="Incoming project messages">
          {applications.map((application) => {
            const isNew = newProjectIds.includes(application.id);
            const isBusy = busyId === application.id;

            return (
              <li
                key={application.id}
                className={(isNew ? "tw:border-amber-300 tw:bg-amber-50/50" : "tw:border-brayo-border tw:bg-brayo-surface") + " tw:grid tw:min-w-0 tw:gap-4 tw:rounded-xl tw:border tw:border-solid tw:p-4 tw:sm:grid-cols-[auto_minmax(0,1fr)_auto] tw:sm:items-center"}
              >
                <span className="tw:grid tw:size-10 tw:place-items-center tw:rounded-xl tw:bg-[color-mix(in_srgb,var(--pos-teal)_13%,var(--pos-surface))] tw:text-[var(--pos-teal-dark)]" aria-hidden="true">
                  <MessageSquareText size={19} />
                </span>
                <div className="tw:min-w-0">
                  <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                    <strong className="tw:truncate tw:text-sm tw:text-brayo-ink">{application.name}</strong>
                    {isNew && <span className="tw:rounded-full tw:bg-amber-300 tw:px-2 tw:py-0.5 tw:text-[11px] tw:font-extrabold tw:text-amber-950">New message</span>}
                    <span className="tw:inline-flex tw:items-center tw:gap-1 tw:rounded-full tw:bg-amber-100 tw:px-2 tw:py-0.5 tw:text-[11px] tw:font-bold tw:text-amber-900"><Clock3 size={13} aria-hidden="true" /> Pending</span>
                  </div>
                  <p className="tw:mt-1 tw:mb-0 tw:wrap-anywhere tw:text-sm tw:text-brayo-muted">
                    A {application.business_type || "business"} workspace request from {application.account_email || application.contact_email || "an owner account"}.
                  </p>
                  <time className="tw:mt-1 tw:block tw:text-xs tw:text-brayo-muted" dateTime={application.created_at}>{formatDate(application.created_at)}</time>
                </div>
                <div className="tw:flex tw:flex-wrap tw:gap-2 tw:sm:justify-end">
                  <button className="tw:min-h-9 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-surface tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary" type="button" onClick={() => onView(application)}>
                    Open message
                  </button>
                  <button className="tw:inline-flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:border-emerald-600 tw:bg-emerald-600 tw:px-3 tw:text-sm tw:font-semibold tw:text-white tw:hover:bg-emerald-700 tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-emerald-700 tw:disabled:cursor-not-allowed tw:disabled:opacity-60" type="button" onClick={() => onReview(application, "approved")} disabled={isBusy}>
                    <Check size={15} aria-hidden="true" /> Approve
                  </button>
                  <button className="tw:inline-flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-solid tw:border-red-500 tw:bg-transparent tw:px-3 tw:text-sm tw:font-semibold tw:text-red-700 tw:hover:bg-red-50 tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-red-700 tw:disabled:cursor-not-allowed tw:disabled:opacity-60" type="button" onClick={() => onReview(application, "rejected")} disabled={isBusy}>
                    <X size={15} aria-hidden="true" /> Reject
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

    </section>
  );
}

export default AdminNotifications;
