import {
  ChartNoAxesCombined,
  LayoutDashboard,
  Package,
  ShoppingCart,
  UsersRound,
} from "lucide-react";

const mockNavigation = [
  { label: "Dashboard", Icon: LayoutDashboard, active: true },
  { label: "Sales & POS", Icon: ShoppingCart },
  { label: "Products & stock", Icon: Package },
  { label: "Customers", Icon: UsersRound },
  { label: "Reports", Icon: ChartNoAxesCombined },
];

function LandingDashboardPreview() {
  return (
    <div
      className="landing-dashboard-preview"
      role="img"
      aria-label="Illustration of the Counter POS dashboard showing sales, stock, customers and business activity"
    >
      <div className="landing-preview-window-bar">
        <span className="landing-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>

        <span>Counter POS workspace</span>

        <span className="landing-preview-ready">
          <i />
          Ready
        </span>
      </div>

      <div className="landing-preview-screen">
        <aside className="landing-preview-sidebar">
          <div className="landing-preview-brand">
            <span>CP</span>
            <strong>Counter POS</strong>
          </div>

          <div className="landing-preview-navigation">
            {mockNavigation.map(({ label, Icon, active }) => (
              <div
                className={`landing-preview-nav-item ${active ? "active" : ""}`}
                key={label}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </aside>

        <div className="landing-preview-main">
          <p className="landing-preview-eyebrow">BUSINESS OVERVIEW</p>
          <h2>Your workspace, at a glance</h2>

          <div className="landing-preview-mini-cards">
            <div>
              <span>Sales</span>
              <strong>Daily activity</strong>
            </div>
            <div>
              <span>Inventory</span>
              <strong>Products &amp; stock</strong>
            </div>
            <div>
              <span>Customers</span>
              <strong>Accounts &amp; balances</strong>
            </div>
          </div>

          <div className="landing-preview-chart">
            <span>Business activity</span>

            <svg
              viewBox="0 0 400 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="landing-preview-chart-area"
                d="M0 100 L42 86 L85 78 L125 61 L168 68 L212 51 L254 58 L300 36 L345 44 L400 18 L400 120 L0 120 Z"
              />
              <path
                className="landing-preview-chart-line"
                d="M0 100 L42 86 L85 78 L125 61 L168 68 L212 51 L254 58 L300 36 L345 44 L400 18"
              />
            </svg>

            <small>Sales, expenses and performance</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingDashboardPreview;
