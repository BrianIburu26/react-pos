import DashboardHome from "./dashboard-home";
import Inventory from "../../inventory/inventory";
import Sales from "../../sales/sales";
import SalesHistory from "../../sales/sales-history";
import Customer from "../../customer/customer";
import Expense from "../../expenses/expense";
import Reports from "../../reports/reports";
import Settings from "../../settings/setting";

function DashboardRoute({ activePage }) {
  if (activePage.id === "dashboard") {
    return <DashboardHome />;
  }

  if (activePage.id === "inventory") {
    return <Inventory />;
  }

  if (activePage.id === "sales-checkout") {
    return <Sales />;
  }

  if (activePage.id === "sales-history") {
    return <SalesHistory />;
  }

  if (activePage.id === "customers") {
    return <Customer />;
  }

  if (activePage.id === "expenses") {
    return <Expense />;
  }

  if (activePage.id === "reports") {
    return <Reports />;
  }

  if (activePage.id === "settings") {
    return <Settings />;
  }

  return (
    <section className="dashboard-panel">
      <h2>{activePage.label}</h2>
      <p>We’ll build this section together.</p>
    </section>
  );
}

export default DashboardRoute;
