import { ChartNoAxesCombined, Wallet } from "lucide-react";

function DashboardInsights({ sales, trend, payments, totalSales }) {
  const maxSales = Math.max(1, ...trend.map((day) => day.total));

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

        {sales.length === 0 ? (
          <div className="dashboard-empty-state">
            <span className="dashboard-empty-icon">
              <ChartNoAxesCombined size={23} aria-hidden="true" />
            </span>
            <strong>No sales recorded yet</strong>
            <p>Complete a checkout and your seven-day sales activity will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-activity-chart" aria-label="Sales over the last seven days">
            {trend.map((day) => (
              <div className="dashboard-activity-column" key={day.dateKey}>
                <div className="dashboard-activity-bar-track">
                  <span
                    className="dashboard-activity-bar"
                    style={{ height: `${Math.max(4, (day.total / maxSales) * 100)}%` }}
                    title={`${day.label}: KSh ${day.total.toFixed(2)}`}
                  />
                </div>
                <small>{day.label}</small>
              </div>
            ))}
          </div>
        )}
      </article>

      <article className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Payment methods</h2>
            <p>Sales by payment type</p>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="dashboard-empty-state">
          <span className="dashboard-empty-icon">
            <Wallet size={23} aria-hidden="true" />
          </span>
          <strong>No payments yet</strong>
          <p>Payment totals will appear here after a sale.</p>
          </div>
        ) : (
          <ul className="dashboard-payment-list">
            {payments.map(({ method, amount }) => (
              <li key={method}>
                <div>
                  <span>{method}</span>
                  <strong>KSh {amount.toLocaleString("en-KE", { minimumFractionDigits: 2 })}</strong>
                </div>
                <div className="dashboard-payment-track">
                  <span style={{ width: `${totalSales ? (amount / totalSales) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}
export default DashboardInsights;
