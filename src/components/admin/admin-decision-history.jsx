import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Building2, CheckCircle2, LoaderCircle, RefreshCw, Search, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getBusinessApplications } from "../../api/admin.js";
import AdminApplicationDialog from "./admin-application-dialog.jsx";
import "./admin.css";

const decisionFilters = ["all", "approved", "rejected"];

function formatDate(value) {
  if (!value) return "Date unavailable";

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function getDecisionDate(application) {
  return application.verified_at || application.updated_at || application.created_at;
}

function AdminDecisionHistory() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  const loadDecisions = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await getBusinessApplications();
      setApplications(result.applications ?? []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialDecisions() {
      try {
        const result = await getBusinessApplications();
        if (isMounted) setApplications(result.applications ?? []);
      } catch (requestError) {
        if (isMounted) setError(requestError.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadInitialDecisions();
    return () => {
      isMounted = false;
    };
  }, []);

  const reviewedApplications = useMemo(
    () => applications
      .filter((application) => ["approved", "rejected"].includes(application.verification_status))
      .sort((first, second) => new Date(getDecisionDate(second)) - new Date(getDecisionDate(first))),
    [applications],
  );

  const visibleApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return reviewedApplications.filter((application) => {
      const matchesFilter = filter === "all" || application.verification_status === filter;
      const searchable = [
        application.name,
        application.account_email,
        application.contact_email,
        application.business_type,
      ].filter(Boolean).join(" ").toLowerCase();

      return matchesFilter && searchable.includes(normalizedQuery);
    });
  }, [filter, query, reviewedApplications]);

  const decisionCounts = useMemo(() => ({
    all: reviewedApplications.length,
    approved: reviewedApplications.filter((application) => application.verification_status === "approved").length,
    rejected: reviewedApplications.filter((application) => application.verification_status === "rejected").length,
  }), [reviewedApplications]);

  return (
    <section className="dashboard-panel tw:min-w-0 tw:overflow-hidden tw:p-0">
      <header className="tw:flex tw:flex-col tw:items-start tw:justify-between tw:gap-4 tw:border-b tw:border-solid tw:border-brayo-border tw:p-5 tw:sm:flex-row tw:sm:items-center">
        <div className="tw:flex tw:items-start tw:gap-3">
          <span className="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-[color-mix(in_srgb,var(--pos-teal)_13%,var(--pos-surface))] tw:text-[var(--pos-teal-dark)]" aria-hidden="true">
            <Building2 size={21} />
          </span>
          <div>
            <p className="admin-eyebrow">ADMIN REVIEW ARCHIVE</p>
            <h1 className="tw:m-0 tw:text-xl tw:font-bold tw:text-brayo-ink">Review ledger</h1>
            <p className="tw:mt-1 tw:mb-0 tw:text-sm tw:text-brayo-muted">A clear record of every workspace decision.</p>
          </div>
        </div>
        <div className="tw:flex tw:flex-wrap tw:gap-2">
          <button className="tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:justify-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary" type="button" onClick={() => navigate("/admin")}>
            <ArrowLeft size={16} aria-hidden="true" /> Project inbox
          </button>
          <button className="tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:justify-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary tw:disabled:cursor-not-allowed tw:disabled:opacity-60" type="button" onClick={() => void loadDecisions()} disabled={isLoading}>
            <RefreshCw size={16} className={isLoading ? "tw:motion-safe:animate-spin" : ""} aria-hidden="true" /> {isLoading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </header>

      <div className="tw:grid tw:gap-4 tw:p-5 tw:lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="tw:flex tw:flex-wrap tw:gap-2" role="tablist" aria-label="Filter decision ledger">
          {decisionFilters.map((status) => {
            const active = filter === status;
            const label = status === "all" ? "All decisions" : status === "approved" ? "Welcome aboard" : "Not approved";

            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                className={(active ? "tw:border-[var(--pos-teal)] tw:bg-[color-mix(in_srgb,var(--pos-teal)_10%,var(--pos-surface))] tw:text-[var(--pos-teal-dark)]" : "tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-muted tw:hover:bg-brayo-page") + " tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:px-3 tw:text-sm tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary"}
                onClick={() => setFilter(status)}
              >
                {label}
                <span className="tw:grid tw:size-5 tw:place-items-center tw:rounded-full tw:bg-brayo-page tw:text-[11px] tw:text-brayo-muted">{decisionCounts[status]}</span>
              </button>
            );
          })}
        </div>
        <label className="tw:flex tw:min-h-10 tw:w-full tw:items-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-brayo-muted tw:lg:w-72">
          <Search size={16} aria-hidden="true" />
          <span className="tw:sr-only">Search the review ledger</span>
          <input className="tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:text-sm tw:text-brayo-ink tw:outline-none" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search project or owner…" />
        </label>
      </div>

      {isLoading ? (
        <div className="tw:flex tw:min-h-64 tw:items-center tw:justify-center tw:gap-3 tw:px-5 tw:py-10 tw:text-sm tw:text-brayo-muted" role="status">
          <LoaderCircle size={20} className="tw:motion-safe:animate-spin" aria-hidden="true" /> Loading the review ledger…
        </div>
      ) : error ? (
        <div className="tw:flex tw:min-h-64 tw:items-start tw:justify-center tw:gap-3 tw:px-5 tw:py-10 tw:text-sm tw:text-brayo-muted" role="alert">
          <XCircle size={21} className="tw:shrink-0 tw:text-red-600" aria-hidden="true" />
          <div>
            <strong className="tw:text-brayo-ink">Could not load the review ledger</strong>
            <p className="tw:my-1.5">{error}</p>
            <button className="tw:min-h-10 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary" type="button" onClick={() => void loadDecisions()}>Try again</button>
          </div>
        </div>
      ) : visibleApplications.length === 0 ? (
        <div className="tw:grid tw:min-h-64 tw:place-items-center tw:gap-2 tw:px-5 tw:py-10 tw:text-center">
          <span className="tw:grid tw:size-11 tw:place-items-center tw:rounded-full tw:bg-brayo-page tw:text-brayo-muted" aria-hidden="true"><Building2 size={20} /></span>
          <h2 className="tw:m-0 tw:text-base tw:font-bold tw:text-brayo-ink">No decisions here yet</h2>
          <p className="tw:m-0 tw:text-sm tw:text-brayo-muted">Reviewed workspace requests will be recorded here.</p>
        </div>
      ) : (
        <ol className="tw:m-0 tw:grid tw:list-none tw:gap-3 tw:p-5">
          {visibleApplications.map((application) => {
            const approved = application.verification_status === "approved";
            const decidedAt = getDecisionDate(application);

            return (
              <li key={application.id} className="tw:grid tw:gap-4 tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-4 tw:sm:grid-cols-[auto_minmax(0,1fr)_auto] tw:sm:items-center">
                <span className={(approved ? "tw:bg-emerald-100 tw:text-emerald-800" : "tw:bg-red-100 tw:text-red-800") + " tw:grid tw:size-10 tw:place-items-center tw:rounded-xl"} aria-hidden="true">
                  {approved ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                </span>
                <div className="tw:min-w-0">
                  <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                    <strong className="tw:truncate tw:text-sm tw:text-brayo-ink">{application.name}</strong>
                    <span className={(approved ? "tw:bg-emerald-100 tw:text-emerald-800" : "tw:bg-red-100 tw:text-red-800") + " tw:rounded-full tw:px-2 tw:py-0.5 tw:text-[11px] tw:font-bold"}>{approved ? "Welcome aboard" : "Not approved"}</span>
                  </div>
                  <p className="tw:mt-1 tw:mb-0 tw:wrap-anywhere tw:text-sm tw:text-brayo-muted">
                    {approved ? "Workspace approved for" : "Workspace request from"} {application.account_email || application.contact_email || "an owner account"}.
                  </p>
                  {application.verification_note && <p className="tw:mt-2 tw:mb-0 tw:rounded-lg tw:bg-brayo-page tw:px-3 tw:py-2 tw:text-sm tw:text-brayo-ink">“{application.verification_note}”</p>}
                  <time className="tw:mt-2 tw:block tw:text-xs tw:text-brayo-muted" dateTime={decidedAt}>{formatDate(decidedAt)}</time>
                </div>
                <button className="tw:min-h-9 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-surface tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary" type="button" onClick={() => setSelectedApplication(application)}>Open record</button>
              </li>
            );
          })}
        </ol>
      )}

      <AdminApplicationDialog application={selectedApplication} onClose={() => setSelectedApplication(null)} onReview={() => undefined} />
    </section>
  );
}

export default AdminDecisionHistory;
