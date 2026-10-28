import { useState } from "react";
import { LogOut } from "lucide-react";

function SidebarAccount({ username, email, onLogout }) {
  const firstInitial = username ? username.charAt(0).toUpperCase() : "U";
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleLogout() {
    setError("");
    setIsSigningOut(true);

    try {
      await onLogout();
    } catch {
      setError("Could not sign out. Please try again.");
      setIsSigningOut(false);
    }
  }

  return (
    <div className="dashboard-sidebar-account">
      <span className="dashboard-avatar">{firstInitial}</span>
      <div className="dashboard-sidebar-account-details">
        <strong>{username}</strong>
        <small>{email || "Signed in"}</small>
        {error && <small role="alert">{error}</small>}
      </div>
      <button
        className="dashboard-logout-button"
        type="button"
        onClick={handleLogout}
        disabled={isSigningOut}
        aria-label={isSigningOut ? "Signing out" : "Sign out"}
        title={isSigningOut ? "Signing out" : "Sign out"}
      >
        <LogOut size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default SidebarAccount;
