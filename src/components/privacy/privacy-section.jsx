function PrivacySection({ number, title, id, children }) {
  return (
    <section className="privacy-section" id={id}>
      <span className="privacy-section-number" aria-hidden="true">
        {number}
      </span>
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default PrivacySection;
