function DashboardProfit({ items, rangeLabel }) {
  const netItem = items.find((item) => item.net);
  const profitStatus = netItem ? netItem.status : "neutral";

  return (
    <section className={"dashboard-profit-card is-" + profitStatus}>
      <div className="dashboard-profit-heading">
        <p>BUSINESS PERFORMANCE</p>
        <h2>Profit &amp; loss</h2>
        <span>Summary for {rangeLabel.toLowerCase()}</span>
      </div>

      <div className="dashboard-profit-values">
        {items.map(({ label, value, net, status }) => (
          <div
            className={"profit-value" + (net ? " net " + status : "")}
            key={label}
          >
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DashboardProfit;
