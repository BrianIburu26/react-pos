import "../dashboard.css";
import SidebarBrand from "./sidebar-brand";
import SidebarNavigation from "./sidebar-navigation";
import SidebarAccount from "./sidebar-account";

function Sidebar({ activeItem, onNavigate, username, email, isOpen, onClose, onLogout }) {
  return (
    <aside
      id="main-navigation"
      className={"dashboard-sidebar" + (isOpen ? " is-open" : "")}
    >
      <SidebarBrand onClose={onClose} />

      <SidebarNavigation activeItem={activeItem} onNavigate={onNavigate} />

      <SidebarAccount username={username} email={email} onLogout={onLogout} />
    </aside>
  );
}

export default Sidebar;

