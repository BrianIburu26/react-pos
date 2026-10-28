import DashboardSummary from "./summary";
import DashboardProfit from "./dashboard-profit";
import DashboardInsights from "./dashboard-insights";
import DashboardWelcome from "./dashboard-welcome";
import usePosData from "../../../contexts/use-pos-data";
import { getDashboardMetrics } from "../dashboard-data";

function DashboardHome() {
  const { sales, products, expenses } = usePosData();
  const metrics = getDashboardMetrics({ sales, products, expenses });

  return (
    <div className="dashboard-home">
      <DashboardWelcome username="Brian" />
      <DashboardSummary cards={metrics.cards} />
      <DashboardProfit items={metrics.profitItems} />
      <DashboardInsights
        sales={sales}
        trend={metrics.trend}
        payments={metrics.payments}
        totalSales={metrics.salesTotal}
      />
    </div>
  );
}
export default DashboardHome;
