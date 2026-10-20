import "./dashboard.css";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  UsersRound,
  Wallet,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", Icon: LayoutDashboard, active: true },
  { label: "Sales & POS", Icon: ShoppingCart },
  { label: "Inventory", Icon: Package },
  { label: "Customers", Icon: UsersRound },
  { label: "Expenses", Icon: Wallet },
  { label: "Reports", Icon: ChartNoAxesCombined },
  { label: "Settings", Icon: Settings },
];

function Sidebar(prop) {
  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-brand">
        <span className="dashboard-brand-mark">CP</span>
        <div>
          <strong>Counter POS</strong>
          <small>Point of sale</small>
        </div>
      </div>

      <p className="dashboard-section-label">WORKSPACE</p>

      <nav className="dashboard-nav" aria-label="Main navigation">
        {menuItems.map(({ label, Icon, active }) => (
          <div
            key={label}
            className={`dashboard-nav-item ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="dashboard-nav-icon">
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span>{label}</span>
          </div>
        ))}
      </nav>

      <div className="dashboard-sidebar-account">
        <span className="dashboard-avatar">U</span>
        <div>
          <strong>{prop.username} </strong>
          <small>Signed in</small>
        </div>
      </div>
    </aside>
  );
}
export default Sidebar;
