import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import DashboardHeader from "./dashboard-components/dashboard-header";
import Sidebar from "./sidebar/sidebar";
import DashboardRoute from "./dashboard-components/dashboard-route";
import dashboardNavigation, { dashboardPages } from "./dashboard-navigation";

function Dashboard({ theme, onThemeChange }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const username = "Brian";

  const activePage =
    dashboardPages.find((item) => item.path === location.pathname) ??
    dashboardNavigation[0];

  function handleNavigate(path) {
    navigate(path);
    setIsSidebarOpen(false);
  }

  function handleLogout() {
    setIsSidebarOpen(false);
    navigate("/login", { replace: true });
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
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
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

        <DashboardRoute activePage={activePage} />
      </main>
    </div>
  );
}

export default Dashboard;
