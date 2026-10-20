import Sidebar from "./sidebar";
import DashboardSummary from "./summary";
import DashboardProfit from "./dashboard-profit";
import DashboardInsights from "./dashboard-insights";
import DashboardWelcome from "./dashboard-welcome";

function Dashboard() {
  return (
    <div className="dashboard-layout">
      <Sidebar username="Brian" />

      <main className="dashboard-main">
        <DashboardWelcome username="Brian" />
        <DashboardSummary />
        <DashboardProfit />
        <DashboardInsights />
      </main>
    </div>
  );
}
export default Dashboard;
