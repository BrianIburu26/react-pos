import { summaryCards } from "../dashboard-data.js";

function DashboardSummary() {
  return (
    <section className="dashboard-summary-grid" aria-label="Business summary">
      {summaryCards.map(({ label, value, note, Icon, tone }) => (
        <article className="dashboard-summary-card" key={label}>
          <span className={`summary-card-icon ${tone}`}>
            <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
          </span>

          <div className="summary-card-text">
            <p>{label}</p>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        </article>
      ))}
    </section>
  );
}

export default DashboardSummary;
