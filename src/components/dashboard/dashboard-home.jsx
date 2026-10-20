import DashboardSummary from "./summary";
import DashboardProfit from "./dashboard-profit";
import DashboardInsights from "./dashboard-insights";
import DashboardWelcome from "./dashboard-welcome";

function DashboardHome() {
  return (
    <main>
      <DashboardWelcome username="Brian" />
      <DashboardSummary />
      <DashboardProfit />
      <DashboardInsights />
    </main>
  );
}
export default DashboardHome;
