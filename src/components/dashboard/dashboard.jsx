import InstalledNavigation from "./installed-navigation";
import { useInstalledApp } from "../../app/installed-app.js";
import requestWorkspaceApi from "../../api/workspace.js";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import DashboardHeader from "./dashboard-components/dashboard-header";
import Sidebar from "./sidebar/sidebar";
import DashboardRoute from "./dashboard-components/dashboard-route";
import dashboardNavigation, { dashboardPages } from "./dashboard-navigation";
import usePosData from "../../contexts/use-pos-data";
import DashboardDataNotice from "./dashboard-data-notice";
import { getAdminAccess } from "../../api/admin.js";

function Dashboard({ theme, onThemeChange, user, username, onSignOut }) {
  const navigate = useNavigate();
  const installed = useInstalledApp();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(
    location.pathname.startsWith("/admin"),
  );
  const { dataError, dismissDataError, workspaceBusiness } = usePosData();
  const [closeoutNotice, setCloseoutNotice] = useState(null);
  const ownerWorkspace = workspaceBusiness?.role === "owner" ? workspaceBusiness.id : null;

  useEffect(() => {
    if (!ownerWorkspace) return;
    let active = true;
    let latestRequest = 0;
    async function checkCloseouts() {
      const request = ++latestRequest;
      try {
        const data = await requestWorkspaceApi("/shift-closeout/review", {
          signal: AbortSignal.timeout(8000),
        });
        if (!Number.isInteger(data?.count) || data.count < 0 ||
          (data.count > 0 && !data.latest)) {
          throw new Error("Invalid closeout notification response.");
        }
        if (active && request === latestRequest) {
          setCloseoutNotice({ workspace: ownerWorkspace, ...data });
        }
      } catch {
        if (active && request === latestRequest) {
          setCloseoutNotice({ workspace: ownerWorkspace, unavailable: true });
        }
      }
    }

    void checkCloseouts();
    const timer = window.setInterval(checkCloseouts, 15000);
    window.addEventListener("closeout-verified", checkCloseouts);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("closeout-verified", checkCloseouts);
    };
  }, [ownerWorkspace]);

  const isAdminRoute = location.pathname.startsWith("/admin");


  useEffect(() => {
    let isMounted = true;

    void getAdminAccess()
      .then((result) => {
        if (isMounted) setIsPlatformAdmin(Boolean(result.isPlatformAdmin));
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (isPlatformAdmin && !isAdminRoute) {
      navigate("/admin", { replace: true });
    }
  }, [isAdminRoute, isPlatformAdmin, navigate]);


  const activePage =
    dashboardPages.find((item) => item.path === location.pathname) ??
    dashboardNavigation[0];

  const showInstalledLayout = installed && !isPlatformAdmin && !isAdminRoute;

  function handleNavigate(path) {
    navigate(path);
    setIsSidebarOpen(false);
  }

  async function handleLogout() {
    setIsSidebarOpen(false);
    await onSignOut();
  }

  return (
    <div
      className={`dashboard-layout ${
        showInstalledLayout ? "installed-pos" : isSidebarCollapsed ? "sidebar-collapsed" : ""
      }`}
      data-theme={theme}
    >
      <Sidebar
        activeItem={activePage.id}
        onNavigate={handleNavigate}
        username={username}
        email={user?.email}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
        isPlatformAdmin={isPlatformAdmin}
        isAdminRoute={isAdminRoute}
        isCollapsed={isSidebarCollapsed}
        onExpandSidebar={() => setIsSidebarCollapsed(false)}
      />

      {isSidebarOpen && (
        <button
          className="dashboard-sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="dashboard-main">
        <DashboardHeader
          username={username}
          closeoutNotice={ownerWorkspace && !isPlatformAdmin
            ? (closeoutNotice?.workspace === ownerWorkspace ? closeoutNotice : {})
            : null}
          theme={theme}
          onThemeChange={onThemeChange}
          isSidebarOpen={isSidebarOpen}
          isSidebarCollapsed={isSidebarCollapsed}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onToggleSidebar={() =>
            setIsSidebarCollapsed((collapsed) => !collapsed)
          }
          isPlatformAdmin={isPlatformAdmin}
          onOpenProjectInbox={() => navigate("/admin")}
          onOpenSettings={isPlatformAdmin ? undefined : () => handleNavigate("/settings")}
          onSignOut={handleLogout}
        />

        <DashboardDataNotice
          message={dataError}
          onDismiss={dismissDataError}
        />

        <DashboardRoute activePage={activePage} username={username} />
      </main>
      {showInstalledLayout && (
        <InstalledNavigation pathname={location.pathname} menuOpen={isSidebarOpen}
          onToggleMenu={() => setIsSidebarOpen((open) => !open)} />
      )}
    </div>
  );
}

export default Dashboard;


