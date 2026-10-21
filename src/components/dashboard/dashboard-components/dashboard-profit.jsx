import { profitItems } from "../dashboard-data";
function DashboardProfit() {
  return (
    <section className="dashboard-profit-card">
      <div className="dashboard-profit-heading">
        <p>BUSINESS PERFORMANCE</p>
        <h2>Profit &amp; loss</h2>
        <span>Summary for today</span>
      </div>

      <div className="dashboard-profit-values">
        {profitItems.map(({ label, value, net }) => (
          <div className={`profit-value ${net ? "net" : ""}`} key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
export default DashboardProfit;
