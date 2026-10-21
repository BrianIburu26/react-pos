import "../dashboard.css";
import SidebarBrand from "./sidebar-brand";
import SidebarNavigation from "./sidebar-navigation";
import SidebarAccount from "./sidebar-account";

function Sidebar({ activeItem, onNavigate, username, isOpen, onClose }) {
  return (
    <aside
      id="main-navigation"
      className={`dashboard-sidebar ${isOpen ? "is-open" : ""}`}
    >
      <div className="dashboard-brand">
        <SidebarBrand onClose={onClose} />
      </div>

      <nav className="dashboard-nav" aria-label="Main navigation">
        <SidebarNavigation activeItem={activeItem} onNavigate={onNavigate} />
      </nav>

      <SidebarAccount username={username} />
    </aside>
  );
}

export default Sidebar;
