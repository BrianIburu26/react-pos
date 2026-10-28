import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  RefreshCw,
  Search,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import {
  deleteAdminUser,
  getAdminAccess,
  getAdminUsers,
  getBusinessApplications,
  reviewBusinessApplication,
} from "../../api/admin.js";
import DashboardDataNotice from "../dashboard/dashboard-data-notice.jsx";
import AdminApplicationsTable from "./admin-applications-table.jsx";
import AdminApplicationDialog from "./admin-application-dialog.jsx";
import AdminReviewDialog from "./admin-review-dialog.jsx";
import AdminUsersTable from "./admin-users-table.jsx";
import AdminDeleteUserDialog from "./admin-delete-user-dialog.jsx";
import "./admin.css";
import "./admin-management.css";

const statusFilters = ["all", "pending", "approved", "rejected"];
const USERS_PER_PAGE = 10;

function AdminPanel() {
  const [activeTab, setActiveTab] = useState("users");
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [access, setAccess] = useState("checking");
  const [isLoadingApplications, setIsLoadingApplications] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [filter, setFilter] = useState("pending");
  const [applicationSearch, setApplicationSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [applicationToView, setApplicationToView] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [busyId, setBusyId] = useState("");

  const loadApplications = useCallback(async () => {
    setIsLoadingApplications(true);
    setError("");
    try {
      const result = await getBusinessApplications();
      setApplications(result.applications ?? []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoadingApplications(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setUsersError("");
    try {
      const result = await getAdminUsers();
      setUsers(result.users ?? []);
      setUserPage(1);
    } catch (requestError) {
      setUsersError(requestError.message);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadAdminData() {
      try {
        const result = await getAdminAccess();
        if (!isMounted) return;
        if (!result.isPlatformAdmin) {
          setAccess("denied");
          setIsLoadingApplications(false);
          setIsLoadingUsers(false);
          return;
        }
        setAccess("allowed");
        void loadApplications();
        void loadUsers();
      } catch (requestError) {
        if (!isMounted) return;
        setAccess(requestError.status === 403 ? "denied" : "allowed");
        setError(requestError.message);
        setIsLoadingApplications(false);
        setIsLoadingUsers(false);
      }
    }

    void loadAdminData();
    return () => {
      isMounted = false;
    };
  }, [loadApplications, loadUsers]);

  const applicationCounts = useMemo(() => ({
    all: applications.length,
    pending: applications.filter((item) => item.verification_status === "pending").length,
    approved: applications.filter((item) => item.verification_status === "approved").length,
    rejected: applications.filter((item) => item.verification_status === "rejected").length,
  }), [applications]);

  const visibleApplications = useMemo(() => {
    const query = applicationSearch.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus = filter === "all" || application.verification_status === filter;
      const searchable = [
        application.name,
        application.account_email,
        application.contact_email,
        application.phone,
        application.business_type,
      ].filter(Boolean).join(" ").toLowerCase();
      return matchesStatus && searchable.includes(query);
    });
  }, [applications, filter, applicationSearch]);

  const matchingUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    return users.filter((user) =>
      [user.fullName, user.email].filter(Boolean).join(" ").toLowerCase().includes(query),
    );
  }, [users, userSearch]);

  const totalUserPages = Math.max(1, Math.ceil(matchingUsers.length / USERS_PER_PAGE));
  const visibleUsers = matchingUsers.slice((userPage - 1) * USERS_PER_PAGE, userPage * USERS_PER_PAGE);

  async function handleRefresh() {
    if (activeTab === "users") {
      await loadUsers();
      return;
    }
    await loadApplications();
  }

  function requestReview(application, decision) {
    setApplicationToView(null);
    setReviewTarget({ application, decision });
  }

  async function confirmReview(note) {
    if (!reviewTarget) return;
    const { application, decision } = reviewTarget;
    setBusyId(application.id);
    try {
      await reviewBusinessApplication(application.id, decision, note);
      setReviewTarget(null);
      setFeedback({
        message: decision === "approved" ? application.name + " was approved." : application.name + " was rejected.",
        variant: "success",
      });
      await loadApplications();
    } catch (requestError) {
      setFeedback({ message: requestError.message, variant: "error" });
    } finally {
      setBusyId("");
    }
  }

  async function confirmDeleteUser(confirmationEmail) {
    if (!userToDelete) return;
    setBusyId(userToDelete.id);
    try {
      await deleteAdminUser(userToDelete.id, confirmationEmail);
      setUsers((currentUsers) => currentUsers.filter((user) => user.id !== userToDelete.id));
      setUserPage((currentPage) => Math.min(currentPage, Math.max(1, Math.ceil((matchingUsers.length - 1) / USERS_PER_PAGE))));
      setUserToDelete(null);
      setFeedback({
        message: "The account and its business data were permanently deleted.",
        variant: "success",
      });
      void loadApplications();
    } catch (requestError) {
      setFeedback({ message: requestError.message, variant: "error" });
    } finally {
      setBusyId("");
    }
  }

  if (access === "denied") {
    return (
      <section className="dashboard-panel admin-panel">
        <div className="admin-denied-state">
          <span><ShieldCheck size={24} aria-hidden="true" /></span>
          <h2>Admin access required</h2>
          <p>This area is available to approved platform administrators.</p>
        </div>
      </section>
    );
  }

  const isLoading = activeTab === "users" ? isLoadingUsers : isLoadingApplications;

  return (
    <section className="dashboard-panel admin-panel">
      <DashboardDataNotice
        message={feedback?.message}
        variant={feedback?.variant}
        onDismiss={() => setFeedback(null)}
      />

      <header className="admin-page-header">
        <div className="admin-title-lockup">
          <span className="admin-title-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
          <div>
            <p className="admin-eyebrow">COUNTER POS CONTROL CENTER</p>
            <h1>Platform admin</h1>
            <p>Manage user accounts and review new workspace applications.</p>
          </div>
        </div>
        <button className="admin-refresh-button" type="button" onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw size={16} aria-hidden="true" /> {isLoading ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      <div className="admin-tabs" role="tablist" aria-label="Admin sections">
        <button type="button" role="tab" aria-selected={activeTab === "users"} className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>
          <UsersRound size={17} aria-hidden="true" /> Users &amp; data <span>{isLoadingUsers || usersError ? "—" : users.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "applications"} className={activeTab === "applications" ? "active" : ""} onClick={() => setActiveTab("applications")}>
          <Building2 size={17} aria-hidden="true" /> Business applications <span>{applicationCounts.pending}</span>
        </button>
      </div>

      {activeTab === "users" ? (
        <section className="admin-queue-card" aria-labelledby="admin-users-title">
          <div className="admin-queue-heading">
            <div>
              <p className="admin-eyebrow">ACCOUNT DIRECTORY</p>
              <h2 id="admin-users-title">Users &amp; account data</h2>
              <p className="admin-section-copy">Review sign-in status and permanently remove an account with its owned workspace data.</p>
            </div>
            <label className="admin-search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Search users</span>
              <input value={userSearch} onChange={(event) => { setUserSearch(event.target.value); setUserPage(1); }} placeholder="Search name or email…" />
            </label>
          </div>

          {isLoadingUsers ? (
            <div className="admin-loading-state"><span className="admin-spinner" />Loading users from Supabase Auth…</div>
          ) : usersError ? (
            <div className="admin-integration-state" role="alert">
              <ShieldCheck size={21} aria-hidden="true" />
              <div>
                <strong>Could not load user accounts</strong>
                <p>{usersError}</p>
                {usersError.includes("SUPABASE_SECRET_KEY") && <small>Create a secret key in Supabase Project Settings → API Keys. Add it as SUPABASE_SECRET_KEY to backend/.env and the backend’s Vercel environment variables, then restart or redeploy the backend. Do not use your publishable key here or put a secret key in frontend code.</small>}
                <button className="admin-secondary-button" type="button" onClick={() => void loadUsers()}>Try again</button>
              </div>
            </div>
          ) : (
            <>
              {users.length >= 1000 && <p className="admin-limit-note">Showing the first 1,000 accounts. Add server-side paging if your directory grows beyond this.</p>}
              <AdminUsersTable
                users={visibleUsers}
                onDelete={setUserToDelete}
                currentPage={userPage}
                totalPages={totalUserPages}
                onPageChange={setUserPage}
              />
            </>
          )}
        </section>
      ) : (
        <section className="admin-queue-card" aria-labelledby="admin-applications-title">
          <div className="admin-queue-heading">
            <div>
              <p className="admin-eyebrow">WORKSPACE ONBOARDING</p>
              <h2 id="admin-applications-title">Business applications</h2>
              <p className="admin-section-copy">Approve or decline new workspace requests.</p>
            </div>
            <label className="admin-search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Search applications</span>
              <input value={applicationSearch} onChange={(event) => setApplicationSearch(event.target.value)} placeholder="Search business or owner…" />
            </label>
          </div>

          <div className="admin-filter-row" role="tablist" aria-label="Filter applications by status">
            {statusFilters.map((status) => (
              <button key={status} type="button" role="tab" aria-selected={filter === status} className={filter === status ? "active" : ""} onClick={() => setFilter(status)}>
                {status === "all" ? "All applications" : status[0].toUpperCase() + status.slice(1)}
                <span>{applicationCounts[status]}</span>
              </button>
            ))}
          </div>

          {isLoadingApplications ? (
            <div className="admin-loading-state"><span className="admin-spinner" />Loading applications…</div>
          ) : error ? (
            <div className="admin-integration-state" role="alert">
              <ShieldCheck size={21} aria-hidden="true" />
              <div><strong>Could not load applications</strong><p>{error}</p><button className="admin-secondary-button" type="button" onClick={() => void loadApplications()}>Try again</button></div>
            </div>
          ) : (
            <AdminApplicationsTable applications={visibleApplications} onView={setApplicationToView} onReview={requestReview} busyId={busyId} />
          )}
        </section>
      )}

      <AdminApplicationDialog application={applicationToView} onClose={() => setApplicationToView(null)} onReview={requestReview} />
      <AdminReviewDialog key={reviewTarget ? reviewTarget.application.id + "-" + reviewTarget.decision : "closed"} target={reviewTarget} onCancel={() => setReviewTarget(null)} onConfirm={confirmReview} isSaving={Boolean(busyId)} />
      <AdminDeleteUserDialog user={userToDelete} onCancel={() => setUserToDelete(null)} onConfirm={confirmDeleteUser} isDeleting={Boolean(busyId && userToDelete?.id === busyId)} />
    </section>
  );
}

export default AdminPanel;
