function ReportSummary({ cards }) {
  return (
    <section className="reports-summary-grid" aria-label="Report totals">
      {cards.map(({ label, value, note, Icon, tone }) => (
        <article className="reports-summary-card" key={label}>
          <span className={`reports-summary-icon ${tone}`}>
            <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div>
            <p>{label}</p>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        </article>
      ))}
    </section>
  );
}

export default ReportSummary;
