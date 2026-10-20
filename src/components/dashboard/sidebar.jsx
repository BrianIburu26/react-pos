import "./dashboard.css";
import dashboardNavigation from "./dashboard-navigation";
import { X } from "lucide-react";

function Sidebar({ activeItem, onNavigate, username, isOpen, onClose }) {
  const firstInitial = username ? username.charAt(0).toUpperCase() : "U";

  return (
    <aside
      id="main-navigation"
      className={`dashboard-sidebar ${isOpen ? "is-open" : ""}`}
    >
      <div className="dashboard-brand">
        <span className="dashboard-brand-mark">CP</span>

        <div>
          <strong>Counter POS</strong>
          <small>Point of sale</small>
        </div>

        <button
          className="dashboard-sidebar-close"
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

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

      <div className="dashboard-sidebar-account">
        <span className="dashboard-avatar">{firstInitial}</span>
        <div>
          <strong>{username}</strong>
          <small>Signed in</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
