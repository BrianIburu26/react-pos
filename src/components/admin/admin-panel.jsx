import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Check, Clock3, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import {
  getAdminAccess,
  getBusinessApplications,
  reviewBusinessApplication,
} from "../../api/admin.js";
import AdminApplicationsTable from "./admin-applications-table.jsx";
import AdminApplicationDialog from "./admin-application-dialog.jsx";
import AdminReviewDialog from "./admin-review-dialog.jsx";
import "./admin.css";

const statusFilters = ["all", "pending", "approved", "rejected"];

function AdminPanel() {
  const [applications, setApplications] = useState([]);
  const [access, setAccess] = useState("checking");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [applicationToView, setApplicationToView] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [busyId, setBusyId] = useState("");

  const loadApplications = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const accessResult = await getAdminAccess();
      if (!accessResult.isPlatformAdmin) {
        setAccess("denied");
        setApplications([]);
        return;
      }
      setAccess("allowed");
      const result = await getBusinessApplications();
      setApplications(result.applications ?? []);
    } catch (requestError) {
      setError(requestError.message);
      setAccess(requestError.status === 403 ? "denied" : "allowed");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialApplications() {
      try {
        const accessResult = await getAdminAccess();
        if (!isMounted) return;

        if (!accessResult.isPlatformAdmin) {
          setAccess("denied");
          setApplications([]);
          return;
        }

        setAccess("allowed");
        const result = await getBusinessApplications();
        if (isMounted) setApplications(result.applications ?? []);
      } catch (requestError) {
        if (!isMounted) return;
        setError(requestError.message);
        setAccess(requestError.status === 403 ? "denied" : "allowed");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadInitialApplications();
    return () => {
      isMounted = false;
    };
  }, []);

  function handleRefresh() {
    setIsLoading(true);
    setError("");
    void loadApplications();
  }

  const counts = useMemo(() => ({
    all: applications.length,
    pending: applications.filter((item) => item.verification_status === "pending").length,
    approved: applications.filter((item) => item.verification_status === "approved").length,
    rejected: applications.filter((item) => item.verification_status === "rejected").length,
  }), [applications]);

  const visibleApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus = filter === "all" || application.verification_status === filter;
      const searchable = [application.name, application.account_email, application.contact_email, application.phone, application.business_type]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && searchable.includes(query);
    });
  }, [applications, filter, search]);

  function requestReview(application, decision) {
    setApplicationToView(null);
    setReviewTarget({ application, decision });
  }

  async function confirmReview(note) {
    if (!reviewTarget) return;
    const { application, decision } = reviewTarget;
    setBusyId(application.id);
    setError("");
    setNotice("");
    try {
      await reviewBusinessApplication(application.id, decision, note);
      setReviewTarget(null);
      setNotice(decision === "approved" ? `${application.name} was approved.` : `${application.name} was rejected.`);
      await loadApplications();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  if (access === "denied") {
    return (
      <section className="dashboard-panel admin-panel">
        <div className="admin-denied-state">
          <span><ShieldCheck size={24} /></span>
          <h2>Admin access required</h2>
          <p>This area is available to approved platform administrators.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-panel admin-panel">
      <header className="admin-page-header">
        <div className="admin-title-lockup">
          <span className="admin-title-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
          <div>
            <p className="admin-eyebrow">COUNTER POS CONTROL CENTER</p>
            <h1>Platform admin</h1>
            <p>Review workspace applications and manage access to the platform.</p>
          </div>
        </div>
        <button className="admin-refresh-button" type="button" onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw size={16} aria-hidden="true" /> {isLoading ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {error && <div className="admin-alert admin-alert-error" role="alert">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success" role="status">{notice}</div>}

      <div className="admin-stat-grid" aria-label="Application summary">
        <article className="admin-stat-card"><span><Building2 size={18} /></span><div><small>Total applications</small><strong>{counts.all}</strong></div></article>
        <article className="admin-stat-card pending"><span><Clock3 size={18} /></span><div><small>Awaiting review</small><strong>{counts.pending}</strong></div></article>
        <article className="admin-stat-card approved"><span><Check size={18} /></span><div><small>Approved</small><strong>{counts.approved}</strong></div></article>
        <article className="admin-stat-card rejected"><span><X size={18} /></span><div><small>Declined</small><strong>{counts.rejected}</strong></div></article>
      </div>

      <section className="admin-queue-card" aria-labelledby="admin-queue-title">
        <div className="admin-queue-heading">
          <div>
            <p className="admin-eyebrow">WORKSPACE ONBOARDING</p>
            <h2 id="admin-queue-title">Business applications</h2>
          </div>
          <label className="admin-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search applications</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search business or owner…" />
          </label>
        </div>

        <div className="admin-filter-row" role="tablist" aria-label="Filter applications by status">
          {statusFilters.map((status) => (
            <button key={status} type="button" role="tab" aria-selected={filter === status} className={filter === status ? "active" : ""} onClick={() => setFilter(status)}>
              {status === "all" ? "All applications" : status[0].toUpperCase() + status.slice(1)}
              <span>{counts[status]}</span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="admin-loading-state"><span className="admin-spinner" />Loading applications…</div>
        ) : (
          <AdminApplicationsTable applications={visibleApplications} onView={setApplicationToView} onReview={requestReview} busyId={busyId} />
        )}
      </section>

      <AdminApplicationDialog application={applicationToView} onClose={() => setApplicationToView(null)} onReview={requestReview} />
      <AdminReviewDialog key={reviewTarget ? `${reviewTarget.application.id}-${reviewTarget.decision}` : "closed"} target={reviewTarget} onCancel={() => setReviewTarget(null)} onConfirm={confirmReview} isSaving={Boolean(busyId)} />
    </section>
  );
}

export default AdminPanel;
