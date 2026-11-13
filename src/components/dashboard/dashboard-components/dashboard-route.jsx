import CloseoutHistory from "../../sales/closeout-history";
import StockMovements from "../../inventory/stock-movements";
import { Navigate } from "react-router-dom";
import DashboardHome from "./dashboard-home";
import usePosData from "../../../contexts/use-pos-data";
import Inventory from "../../inventory/inventory";
import InventoryCategories from "../../inventory/inventory-categories";
import InventoryServices from "../../inventory/inventory-services";
import Sales from "../../sales/sales";
import SalesHistory from "../../sales/sales-history";
import ShiftCloseout from "../../sales/shift-closeout";
import Customer from "../../customer/customer";
import Expense from "../../expenses/expense";
import Reports from "../../reports/reports";
import Settings from "../../settings/setting";
import TeamAccess from "../../team-access/team-access";
import AdminPanel from "../../admin/admin-panel.jsx";
import AdminDecisionHistory from "../../admin/admin-decision-history.jsx";

function DashboardRoute({ activePage, username }) {
  const { businessSettings, workspaceBusiness } = usePosData();
  const canOpenServices = ["services", "both"].includes(
    businessSettings.offering,
  );
  if (activePage.id === "dashboard") {
    return <DashboardHome username={username} />;
  }

  if (activePage.id === "stock-movements") return <StockMovements />;

  if (activePage.id === "inventory-products") {
    return <Inventory />;
  }

  if (activePage.id === "inventory-categories") {
    return <InventoryCategories />;
  }

  if (activePage.id === "inventory-services") {
    return canOpenServices ? (
      <InventoryServices />
    ) : (
      <Navigate to="/inventory" replace />
    );
  }

  if (activePage.id === "checkout-products" || activePage.id === "checkout-services") {
    const services = activePage.id === "checkout-services";
    if (services && !canOpenServices) return <Navigate to="/sales" replace />;
    if (!services && businessSettings.offering === "services") {
      return <Navigate to="/sales/services" replace />;
    }
    return <Sales checkoutType={services ? "services" : "products"} />;
  }

  if (activePage.id === "shift-history") {
    return ["owner", "admin"].includes(workspaceBusiness?.role)
      ? <CloseoutHistory key={workspaceBusiness.id} />
      : <Navigate to="/sales/closeout" replace />;
  }

  if (activePage.id === "shift-transactions" || activePage.id === "shift-reconciliation") {
    return <ShiftCloseout view={activePage.id === "shift-transactions" ? "transactions" : "reconciliation"} />;
  }

  if (activePage.id === "invoices") return <SalesHistory key="invoices" invoicesOnly />;

  if (activePage.id === "sales-history") {
    return <SalesHistory />;
  }

  if (activePage.id === "customers") {
    return <Customer />;
  }

  if (activePage.id === "expenses") {
    return <Expense />;
  }

  if (activePage.id.startsWith("reports-")) {
    return <Reports activeSection={activePage.id} />;
  }

  if (activePage.id === "settings") {
    return <Settings />;
  }

  if (activePage.id === "team-access") {
    return <TeamAccess />;
  }

  if (activePage.id === "platform-admin-inbox") {
    return <AdminPanel />;
  }

  if (activePage.id === "platform-admin-decisions") {
    return <AdminDecisionHistory />;
  }

  return (
    <section className="dashboard-panel">
      <h2>{activePage.label}</h2>
      <p>We’ll build this section together.</p>
    </section>
  );
}

export default DashboardRoute;
