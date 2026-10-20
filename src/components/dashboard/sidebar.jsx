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
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "sales", label: "Sales & POS", Icon: ShoppingCart },
  { id: "inventory", label: "Inventory", Icon: Package },
  { id: "customers", label: "Customers", Icon: UsersRound },
  { id: "expenses", label: "Expenses", Icon: Wallet },
  { id: "reports", label: "Reports", Icon: ChartNoAxesCombined },
  { id: "settings", label: "Settings", Icon: Settings },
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
        {menuItems.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`dashboard-nav-item ${prop.activeItem === id ? "active" : ""}`}
            onClick={() => prop.onNavigate(id)}
            aria-current={prop.activeItem === id ? "page" : undefined}
          >
            <span className="dashboard-nav-icon">
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span>{label}</span>
          </button>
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
