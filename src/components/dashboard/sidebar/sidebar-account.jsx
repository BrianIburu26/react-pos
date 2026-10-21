function SidebarAccount({username}) {
  const firstInitial = username ? username.charAt(0).toUpperCase() : "U";

  return (
    <div className="dashboard-sidebar-account">
      <span className="dashboard-avatar">{firstInitial}</span>
      <div>
        <strong>{username}</strong>
        <small>Signed in</small>
      </div>
    </div>
  );
}
export default SidebarAccount;
