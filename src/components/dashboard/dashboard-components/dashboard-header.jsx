import {
  PanelLeftOpen,
  PanelLeftClose,
  Sun,
  Monitor,
  Moon,
} from "lucide-react";

function DashboardHeader({
  username,
  isSidebarOpen,
  isSidebarCollapsed,
  onOpenSidebar,
  onToggleSidebar,
  theme,
  onThemeChange,
}) {
  const themeOptions = [
    { value: "light", label: "Light theme", Icon: Sun },
    { value: "system", label: "System theme", Icon: Monitor },
    { value: "dark", label: "Dark theme", Icon: Moon },
  ];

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

      <div
        className="dashboard-theme-picker"
        role="group"
        aria-label="Choose theme"
      >
        {themeOptions.map(({ value, label, Icon }) => (
          <button
            key={value}
            className={`dashboard-theme-option ${
              theme === value ? "active" : ""
            }`}
            type="button"
            aria-label={label}
            aria-pressed={theme === value}
            title={label}
            onClick={() => onThemeChange(value)}
          >
            <Icon aria-hidden="true" />
          </button>
        ))}
      </div>

      <span className="dashboard-topbar-account">{username}</span>
    </header>
  );
}

export default DashboardHeader;
