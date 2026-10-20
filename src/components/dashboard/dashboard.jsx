import Sidebar from "./sidebar";
import DashboardHome from "./dashboard-home";

function Dashboard() {
  return (
    <div className="dashboard-layout">
      <Sidebar username="Brian" />

      <main className="dashboard-main">
        <DashboardHome />
      </main>
    </div>
  );
}
export default Dashboard;
