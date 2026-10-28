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
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);
  const { dataError, dismissDataError } = usePosData();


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


  const activePage =
    dashboardPages.find((item) => item.path === location.pathname) ??
    dashboardNavigation[0];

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
        isSidebarCollapsed ? "sidebar-collapsed" : ""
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
          theme={theme}
          onThemeChange={onThemeChange}
          isSidebarOpen={isSidebarOpen}
          isSidebarCollapsed={isSidebarCollapsed}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onToggleSidebar={() =>
            setIsSidebarCollapsed((collapsed) => !collapsed)
          }
        />

        <DashboardDataNotice
          message={dataError}
          onDismiss={dismissDataError}
        />

        <DashboardRoute activePage={activePage} />
      </main>
    </div>
  );
}

export default Dashboard;


