function PrivacyHero() {
  return (
    <section className="privacy-hero" aria-labelledby="privacy-title">
      <div className="privacy-hero-copy">
        <p className="privacy-eyebrow">PRIVACY AT COUNTER POS</p>
        <h1 id="privacy-title">Your business data deserves a clear explanation.</h1>
        <p className="privacy-lede">
          Here’s what information the POS handles, why it is used, which
          providers help run the service, and how to contact us about privacy.
        </p>
        <p className="privacy-updated">
          <span aria-hidden="true">✓</span> Last updated{" "}
          <strong>27 October 2026</strong>
        </p>
      </div>
      <aside className="privacy-hero-card" aria-label="Privacy summary">
        <span className="privacy-card-icon" aria-hidden="true">⌑</span>
        <p className="privacy-card-kicker">AT A GLANCE</p>
        <h2>Business records stay in their workspace.</h2>
        <p>
          Signed-in users with access to a business can use its records.
          Workspace owners manage staff access.
        </p>
      </aside>
    </section>
  );
}

export default PrivacyHero;
