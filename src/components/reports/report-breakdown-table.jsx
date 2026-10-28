import { formatReportCurrency } from "./report-data";

function ReportBreakdownTable({ buckets, title = "Period breakdown", currencySymbol = "KSh" }) {
  return (
    <section className="reports-breakdown-panel">
      <header>
        <div>
          <h2>{title}</h2>
          <p>Revenue, profit, expenses, and order count for each period.</p>
        </div>
      </header>

      <div className="reports-breakdown-table-wrap">
        <table className="reports-breakdown-table">
          <thead>
            <tr>
              <th scope="col">Period</th>
              <th scope="col">Revenue</th>
              <th scope="col">Net profit / loss</th>
              <th scope="col">Expenses</th>
              <th scope="col">Orders</th>
            </tr>
          </thead>
          <tbody>
            {buckets.length === 0 ? (
              <tr>
                <td colSpan="5">No report data for these dates.</td>
              </tr>
            ) : (
              buckets.map((bucket) => (
                <tr key={bucket.key}>
                  <td>{bucket.label}</td>
                  <td>{formatReportCurrency(bucket.revenue, currencySymbol)}</td>
                  <td className={bucket.netProfit < 0 ? "is-loss" : "is-profit"}>
                    {formatReportCurrency(bucket.netProfit, currencySymbol)}
                  </td>
                  <td>{formatReportCurrency(bucket.expenses, currencySymbol)}</td>
                  <td>{bucket.orders}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportBreakdownTable;
