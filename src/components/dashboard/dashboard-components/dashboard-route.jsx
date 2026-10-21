import DashboardHome from "./dashboard-home";
import Inventory from "../../inventory/inventory";

function DashboardRoute({ activePage }) {
  if (activePage.id === "dashboard") {
    return <DashboardHome />;
  }

  if (activePage.id === "inventory") {
    return <Inventory />;
  }

  return (
    <section className="dashboard-panel">
      <h2>{activePage.label}</h2>
      <p>We’ll build this section together.</p>
    </section>
  );
}

export default DashboardRoute;
