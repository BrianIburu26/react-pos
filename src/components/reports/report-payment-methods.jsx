import { formatReportCurrency } from "./report-data";

function ReportPaymentMethods({ payments, totalSales, currencySymbol = "KSh" }) {
  return (
    <section className="dashboard-panel reports-payment-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Payment methods</h2>
          <p>How customers paid during this period.</p>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="reports-empty-state">No payments in this period.</div>
      ) : (
        <ul className="reports-payment-list">
          {payments.map(({ method, amount }) => {
            const percentage = totalSales ? (amount / totalSales) * 100 : 0;

            return (
              <li key={method}>
                <div className="reports-payment-label">
                  <span>{method}</span>
                  <strong>{formatReportCurrency(amount, currencySymbol)}</strong>
                </div>
                <div className="reports-payment-track">
                  <span style={{ width: `${percentage}%` }} />
                </div>
                <small>{percentage.toFixed(0)}% of sales</small>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ReportPaymentMethods;
