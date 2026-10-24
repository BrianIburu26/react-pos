import DashboardHome from "./dashboard-home";
import Inventory from "../../inventory/inventory";
import Sales from "../../sales/sales";
import Customer from "../../customer/customer";
import Expense from "../../expenses/expense";

function DashboardRoute({ activePage }) {
  if (activePage.id === "dashboard") {
    return <DashboardHome />;
  }

  if (activePage.id === "inventory") {
    return <Inventory />;
  }

  if (activePage.id === "sales") {
    return <Sales />;
  }

  if (activePage.id === "customers") {
    return <Customer />;
  }

  if (activePage.id === "expenses") {
    return <Expense />;
  }

  return (
    <section className="dashboard-panel">
      <h2>{activePage.label}</h2>
      <p>We’ll build this section together.</p>
    </section>
  );
}

export default DashboardRoute;
