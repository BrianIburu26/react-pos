import { Link } from "react-router-dom";
import { Store } from "lucide-react";

function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer-inner">
        <Link className="landing-brand landing-footer-brand" to="/">
          <span className="landing-brand-icon">
            <Store size={21} aria-hidden="true" />
          </span>
          <span>
            Counter <strong>POS</strong>
          </span>
        </Link>

        <p>Point of sale and business workspace</p>

        <nav className="landing-footer-links" aria-label="Footer navigation">
          <a href="/privacy.html">Privacy</a>
          <a href="/counter-pos-quick-start-manual.pdf" download>
            Download sample manual
          </a>
        </nav>

        <small className="landing-copyright">
          © {new Date().getFullYear()} Counter POS
        </small>
      </div>
    </footer>
  );
}

export default LandingFooter;
