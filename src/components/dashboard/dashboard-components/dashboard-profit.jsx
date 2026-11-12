import { ChartNoAxesCombined } from "lucide-react";

function DashboardProfit({ items, rangeLabel }) {
  const netItem = items.find((item) => item.net);

  return (
    <section className="dashboard-panel dashboard-performance" aria-labelledby="dashboard-performance-title">
      <header className="dashboard-performance-heading">
        <span className="dashboard-performance-icon"><ChartNoAxesCombined size={21} aria-hidden="true" /></span>
        <div>
          <h2 id="dashboard-performance-title">Profit &amp; loss</h2>
          <p>{rangeLabel}</p>
        </div>
      </header>
      <div className="dashboard-performance-body">
        <dl className="dashboard-performance-totals">
          {items.filter((item) => !item.net).map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {netItem && (
          <dl className="dashboard-performance-result" data-status={netItem.status}>
            <dt>{netItem.label}</dt>
            <dd>{netItem.value}</dd>
          </dl>
        )}
      </div>
    </section>
  );
}

export default DashboardProfit;
