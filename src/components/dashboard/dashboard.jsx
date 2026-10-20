import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./sidebar";
import DashboardHome from "./dashboard-home";
import Inventory from "../inventory/inventory";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const activeSection =
    location.pathname === "/inventory" ? "inventory" : "dashboard";

  function handleNavigate(section) {
    const routes = {
      dashboard: "/dashboard",
      inventory: "/inventory",
    };

    if (routes[section]) {
      navigate(routes[section]);
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar
        activeItem={activeSection}
        onNavigate={handleNavigate}
        username="Brian"
      />

      <main className="dashboard-main">
        {activeSection === "dashboard" && <DashboardHome />}
        {activeSection === "inventory" && <Inventory />}
      </main>
    </div>
  );
}

export default Dashboard;
