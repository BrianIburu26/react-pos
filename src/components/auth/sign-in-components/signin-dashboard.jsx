function SignInDashboardPreview() {
  return (
    <div className="signin-dashboard-preview" aria-hidden="true">
      <aside className="signin-preview-sidebar">
        <strong>
          <span>⌂</span> Counter POS
        </strong>
        <span className="selected">▦ &nbsp; Dashboard</span>
        <span>▣ &nbsp; Sales &amp; POS</span>
        <span>◇ &nbsp; Inventory</span>
        <span>▤ &nbsp; Reports</span>
        <span>⚙ &nbsp; Settings</span>
      </aside>

      <div className="signin-preview-main">
        <h3>Welcome back!</h3>
        <div className="signin-preview-stats">
          <div>
            <small>Total sales</small>
            <strong>KSh 245,680</strong>
          </div>
          <div>
            <small>Transactions</small>
            <strong>356</strong>
          </div>
          <div>
            <small>Low stock</small>
            <strong>12 items</strong>
          </div>
        </div>
        <div className="signin-preview-chart">
          <span>Sales overview</span>
          <svg viewBox="0 0 380 120" preserveAspectRatio="none">
            <path d="M0 95 C34 70 44 84 76 54 S119 83 157 48 204 71 241 35 292 58 333 27 359 40 380 14" />
            <path d="M0 108 C45 94 62 98 99 80 S155 96 193 69 241 83 275 62 337 76 380 48" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default SignInDashboardPreview;
