import { ChartNoAxesCombined, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../../format-currency.js";

function DashboardInsights({
  sales,
  trend,
  payments,
  totalSales,
  rangeLabel,
  currencySymbol = "KSh",
}) {
  const hasActivity = sales.length > 0 || trend.some((day) => day.total !== 0);
  const maxSales = Math.max(1, ...trend.map((day) => Math.abs(day.total)));

  return (
    <section className="dashboard-insights-grid">
      <article className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Net sales activity</h2>
            <p>Sales after refunds</p>
          </div>
          <span className="dashboard-panel-badge">{rangeLabel}</span>
        </div>

        {!hasActivity ? (
          <div className="dashboard-empty-state">
            <span className="dashboard-empty-icon">
              <ChartNoAxesCombined size={23} aria-hidden="true" />
            </span>
            <strong>No sales recorded in this range</strong>
            <p>Complete a checkout to see sales activity here.</p>
            <Link className="dashboard-empty-action" to="/sales">
              Open Sales &amp; POS
            </Link>
          </div>
        ) : (
          <div
            className="dashboard-activity-chart"
            role="img"
            aria-label={"Net sales across " + rangeLabel}
          >
            {trend.map((day) => (
              <div className="dashboard-activity-column" key={day.dateKey}>
                <div className="dashboard-activity-bar-track">
                  <span
                    className="dashboard-activity-bar"
                    data-negative={day.total < 0}
                    style={{
                      height: Math.max(4, (Math.abs(day.total) / maxSales) * 100) + "%",
                    }}
                    title={day.label + ": " + formatCurrency(day.total, currencySymbol)}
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
            <h2>Gross sales by payment method</h2>
            <p>Sales by payment type for this range</p>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="dashboard-empty-state">
            <span className="dashboard-empty-icon">
              <Wallet size={23} aria-hidden="true" />
            </span>
            <strong>No payments in this range</strong>
            <p>Payment totals appear after a completed sale.</p>
            <Link className="dashboard-empty-action secondary" to="/sales">
              Start a sale
            </Link>
          </div>
        ) : (
          <ul className="dashboard-payment-list">
            {payments.map(({ method, amount }) => (
              <li key={method}>
                <div>
                  <span>{method}</span>
                  <strong>
                    {formatCurrency(amount, currencySymbol)}
                  </strong>
                </div>
                <div className="dashboard-payment-track">
                  <span
                    style={{
                      width: (totalSales ? (amount / totalSales) * 100 : 0) + "%",
                    }}
                  />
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
