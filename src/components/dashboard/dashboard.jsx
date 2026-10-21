import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Menu } from "lucide-react";

import Sidebar from "./sidebar/sidebar";
import DashboardHome from "./dashboard-components/dashboard-home";
import Inventory from "../inventory/inventory";
import dashboardNavigation from "./dashboard-navigation";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const username = "Brian";

  const activePage =
    dashboardNavigation.find((item) => item.path === location.pathname) ??
    dashboardNavigation[0];

  function handleNavigate(path) {
    navigate(path);
    setIsSidebarOpen(false);
  }

  return (
    <div
      className={`dashboard-layout ${
        isSidebarCollapsed ? "sidebar-collapsed" : ""
      }`}
    >
      <Sidebar
        activeItem={activePage.id}
        onNavigate={handleNavigate}
        username={username}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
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
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-controls">
            <button
              className="dashboard-mobile-menu"
              type="button"
              aria-controls="main-navigation"
              aria-expanded={isSidebarOpen}
              aria-label="Open navigation"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu aria-hidden="true" />
            </button>

            <button
              className="dashboard-desktop-toggle"
              type="button"
              aria-controls="main-navigation"
              aria-expanded={!isSidebarCollapsed}
              aria-label={
                isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
            >
              <Menu aria-hidden="true" />
            </button>
          </div>

          <strong className="dashboard-topbar-title">Counter POS</strong>
          <span className="dashboard-topbar-account">{username}</span>
        </header>

        {activePage.id === "dashboard" && <DashboardHome />}
        {activePage.id === "inventory" && <Inventory />}

        {activePage.id !== "dashboard" && activePage.id !== "inventory" && (
          <section className="dashboard-panel">
            <h2>{activePage.label}</h2>
            <p>We’ll build this section together.</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
