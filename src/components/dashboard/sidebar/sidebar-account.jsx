import { LogOut } from "lucide-react";

function SidebarAccount({ username, onLogout }) {
  const firstInitial = username ? username.charAt(0).toUpperCase() : "U";

  return (
    <div className="dashboard-sidebar-account">
      <span className="dashboard-avatar">{firstInitial}</span>
      <div className="dashboard-sidebar-account-details">
        <strong>{username}</strong>
        <small>Signed in</small>
      </div>
      <button className="dashboard-logout-button" type="button" onClick={onLogout} aria-label="Sign out" title="Sign out">
        <LogOut size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default SidebarAccount;
