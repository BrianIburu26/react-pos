function ReportSummary({ cards }) {
  return (
    <section className="reports-summary-grid" aria-label="Report totals">
      {cards.map(({ label, value, note, tone }) => (
        <article
          className={"reports-summary-card reports-summary-card-" + (tone || "teal")}
          key={label}
        >
          <p>{label}</p>
          <strong>{value}</strong>
          <small>{note}</small>
        </article>
      ))}
    </section>
  );
}

export default ReportSummary;
