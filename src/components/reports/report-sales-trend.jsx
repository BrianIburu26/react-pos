import { formatReportCurrency } from "./report-data";

function ReportSalesTrend({ buckets }) {
  const maxValue = Math.max(
    1,
    ...buckets.flatMap((bucket) => [bucket.sales, bucket.expenses]),
  );

  return (
    <section className="dashboard-panel reports-trend-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Sales and expenses</h2>
          <p>Compare income with costs for this period.</p>
        </div>
        <span className="reports-chart-legend">
          <span className="sales-legend-dot" /> Sales
          <span className="expenses-legend-dot" /> Expenses
        </span>
      </div>

      <div
        className="reports-chart"
        role="img"
        aria-label="Sales and expenses chart"
      >
        {buckets.map((bucket) => (
          <div className="reports-chart-column" key={bucket.label}>
            <div className="reports-bar-pair">
              <span
                className="reports-bar sales-bar"
                style={{
                  height: `${Math.max(4, (bucket.sales / maxValue) * 100)}%`,
                }}
                title={`Sales: ${formatReportCurrency(bucket.sales)}`}
              />
              <span
                className="reports-bar expenses-bar"
                style={{
                  height: `${Math.max(4, (bucket.expenses / maxValue) * 100)}%`,
                }}
                title={`Expenses: ${formatReportCurrency(bucket.expenses)}`}
              />
            </div>
            <small>{bucket.label}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ReportSalesTrend;
