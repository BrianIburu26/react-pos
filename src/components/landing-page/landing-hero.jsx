import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import LandingDashboardPreview from "./landing-dashboard";

function LandingHero() {
  return (
    <section className="landing-hero">
      <div className="landing-container landing-hero-grid">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow">A CLEARER VIEW OF YOUR BUSINESS</p>

          <h1>Sales, stock and customers in one place.</h1>

          <p className="landing-hero-description">
            Counter POS is a browser-based point of sale workspace for
            businesses that sell products, services, or both. Keep daily
            operations together and see how your business is doing.
          </p>

          <div className="landing-hero-actions">
            <Link className="landing-primary-button" to="/register">
              Create a business workspace
              <ArrowRight size={17} aria-hidden="true" />
            </Link>

            <Link className="landing-secondary-link" to="/login">
              Already have a workspace? Sign in
            </Link>
          </div>

          <p className="landing-review-note">
            New workspaces are reviewed before access is enabled.
          </p>
        </div>

        <div className="landing-hero-visual">
          <LandingDashboardPreview />

          <div className="landing-workspace-badge">
            <span className="landing-badge-check" aria-hidden="true">
              ✓
            </span>
            <span>
              <strong>One connected workspace</strong>
              <small>Manage everyday operations</small>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingHero;
