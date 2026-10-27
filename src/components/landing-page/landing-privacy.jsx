import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

function LandingPrivacy() {
  return (
    <section className="landing-privacy-section" id="privacy">
      <div className="landing-container">
        <div className="landing-privacy-card">
          <span className="landing-privacy-icon">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>

          <div className="landing-privacy-copy">
            <h2>Your account stays within Counter POS</h2>
            <p>
              Sign in with the email address and password you used to create
              your Counter POS account. The service does not request your Google
              password.
            </p>
          </div>

          <Link className="landing-privacy-link" to="/privacy">
            Read the privacy notice
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default LandingPrivacy;
