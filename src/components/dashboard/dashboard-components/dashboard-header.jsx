import {
  PanelLeftOpen,
  PanelLeftClose,
} from "lucide-react";
import ThemeSwitcher from "../../shared/theme-switcher.jsx";

function DashboardHeader({
  username,
  isSidebarOpen,
  isSidebarCollapsed,
  onOpenSidebar,
  onToggleSidebar,
  theme,
  onThemeChange,
}) {
  return (
    <header className="dashboard-topbar">
      <div className="dashboard-topbar-controls">
        <button
          className="dashboard-mobile-menu"
          type="button"
          aria-controls="main-navigation"
          aria-expanded={isSidebarOpen}
          aria-label="Open navigation"
          onClick={onOpenSidebar}
        >
          <PanelLeftOpen aria-hidden="true" />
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
          onClick={onToggleSidebar}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen aria-hidden="true" />
          ) : (
            <PanelLeftClose aria-hidden="true" />
          )}
        </button>
      </div>

      <strong className="dashboard-topbar-title">Counter POS</strong>

      <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} className="tw:justify-self-end" />

      <span className="dashboard-topbar-account">{username}</span>
    </header>
  );
}

export default DashboardHeader;
