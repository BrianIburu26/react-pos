import dashboardNavigation from "../dashboard-navigation";

function SidebarNavigation({ activeItem, onNavigate }) {
  return (
    <>
      <p className="dashboard-section-label">WORKSPACE</p>

      <nav className="dashboard-nav" aria-label="Main navigation">
        {dashboardNavigation.map(({ id, label, Icon, path }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-current={activeItem === id ? "page" : undefined}
            data-tooltip={label}
            className={`dashboard-nav-item ${
              activeItem === id ? "active" : ""
            }`}
            onClick={() => onNavigate(path)}
          >
            <span className="dashboard-nav-icon">
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

export default SidebarNavigation;
