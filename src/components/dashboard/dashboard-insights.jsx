import { ChartNoAxesCombined, Wallet } from "lucide-react";
function DashboardInsights() {
  return (
    <section className="dashboard-insights-grid">
      <article className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Sales activity</h2>
            <p>Daily sales over the last seven days</p>
          </div>
          <span className="dashboard-panel-badge">Last 7 days</span>
        </div>

        <div className="dashboard-empty-state">
          <span className="dashboard-empty-icon">
            <ChartNoAxesCombined size={23} aria-hidden="true" />
          </span>
          <strong>No sales recorded yet</strong>
          <p>Sales activity will appear here after your first checkout.</p>
        </div>
      </article>

      <article className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Payment methods</h2>
            <p>Sales by payment type</p>
          </div>
        </div>

        <div className="dashboard-empty-state">
          <span className="dashboard-empty-icon">
            <Wallet size={23} aria-hidden="true" />
          </span>
          <strong>No payments yet</strong>
          <p>Payment totals will appear here after a sale.</p>
        </div>
      </article>
    </section>
  );
}
export default DashboardInsights;
