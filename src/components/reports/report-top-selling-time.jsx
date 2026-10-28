import { Clock3 } from "lucide-react";
import { formatReportCurrency } from "./report-data";

function ReportTopSellingTime({ periods, currencySymbol = "KSh" }) {
  const busiestPeriod = periods[0];

  return (
    <section className="dashboard-panel reports-time-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Busiest sales times</h2>
          <p>Hours ranked by sales revenue using your device local time.</p>
        </div>
      </div>

      {busiestPeriod && (
        <div className="reports-peak-time">
          <span className="reports-peak-time-icon">
            <Clock3 size={18} aria-hidden="true" />
          </span>
          <div>
            <small>PEAK SALES HOUR</small>
            <strong>{busiestPeriod.label}</strong>
            <span>
              {busiestPeriod.orders} {busiestPeriod.orders === 1 ? "sale" : "sales"} · {formatReportCurrency(busiestPeriod.revenue, currencySymbol)}
            </span>
          </div>
        </div>
      )}

      <div className="reports-insight-table-wrap">
        <table className="reports-insight-table">
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Sales</th>
              <th scope="col">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {periods.length === 0 ? (
              <tr>
                <td colSpan="3">
                  <span className="reports-empty-inline">
                    <Clock3 size={17} aria-hidden="true" />
                    No sales times to show for this period.
                  </span>
                </td>
              </tr>
            ) : (
              periods.slice(0, 5).map((period) => (
                <tr key={period.hour}>
                  <td>{period.label}</td>
                  <td>{period.orders}</td>
                  <td>{formatReportCurrency(period.revenue, currencySymbol)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportTopSellingTime;

