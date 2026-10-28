import { formatReportCurrency } from "./report-data";

const chartMetrics = [
  { id: "revenue", label: "Revenue", color: "teal" },
  { id: "netProfit", label: "Net profit", color: "green" },
  { id: "expenses", label: "Expenses", color: "orange" },
  { id: "orders", label: "Orders", color: "blue" },
];

function ReportSalesTrend({ buckets, metric, onMetricChange, grouping, currencySymbol = "KSh" }) {
  const selectedMetric =
    chartMetrics.find((item) => item.id === metric) ?? chartMetrics[0];
  const values = buckets.map((bucket) => Number(bucket[metric] || 0));
  const maxValue = Math.max(0, ...values.map((value) => Math.abs(value)));
  const hasData = maxValue > 0;
  const groupingLabel = {
    daily: "day",
    weekly: "week",
    monthly: "month",
    yearly: "year",
  }[grouping];

  return (
    <section className="reports-dashboard-chart">
      <header className="reports-dashboard-chart-heading">
        <div>
          <h2>{selectedMetric.label} by {groupingLabel}</h2>
          <p>Compare activity across the selected date range.</p>
        </div>

        <div className="reports-chart-metrics" role="group" aria-label="Chart metric">
          {chartMetrics.map((item) => (
            <button
              className={metric === item.id ? "active" : ""}
              key={item.id}
              type="button"
              aria-pressed={metric === item.id}
              onClick={() => onMetricChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {!hasData ? (
        <div className="reports-chart-empty">
          <span className="reports-chart-empty-mark" aria-hidden="true">↗</span>
          <strong>No data to chart for this period</strong>
          <p>Completed sales and expenses will appear here.</p>
        </div>
      ) : (
        <div
          className="reports-metric-chart-scroll"
          role="img"
          aria-label={selectedMetric.label + " grouped by " + groupingLabel}
          tabIndex={0}
        >
          <div className="reports-metric-chart">
            {buckets.map((bucket) => {
              const value = Number(bucket[metric] || 0);
              const height = Math.max(
                value === 0 ? 0 : 3,
                (Math.abs(value) / maxValue) * 100,
              );

              return (
                <div className="reports-metric-column" key={bucket.key}>
                  <div className="reports-metric-bar-area">
                    <span
                      className={
                        "reports-metric-bar " +
                        selectedMetric.color +
                        (value < 0 ? " negative" : "")
                      }
                      style={{ height: String(height) + "%" }}
                      title={
                        metric === "orders"
                          ? bucket.label + ": " + value + " orders"
                          : bucket.label + ": " + formatReportCurrency(value, currencySymbol)
                      }
                    />
                  </div>
                  <strong className="reports-metric-value">
                    {metric === "orders"
                      ? value
                      : formatReportCurrency(value, currencySymbol)}
                  </strong>
                  <small>{bucket.label}</small>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default ReportSalesTrend;
