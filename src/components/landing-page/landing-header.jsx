import { useState } from "react";
import { Link } from "react-router-dom";
import ThemeSwitcher from "../shared/theme-switcher.jsx";
import {
  ArrowRight,
  Menu,
  Store,
  X,
} from "lucide-react";

function LandingHeader({ theme, onThemeChange }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  return (
    <header className="landing-header">
      <div className="landing-header-inner">
        <Link className="landing-brand" to="/" aria-label="Counter POS home">
          <span className="landing-brand-icon">
            <Store size={22} aria-hidden="true" />
          </span>
          <span>
            Counter <strong>POS</strong>
          </span>
        </Link>

        <button
          className="landing-mobile-menu-button"
          type="button"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
        >
          {isMobileMenuOpen ? (
            <X size={20} aria-hidden="true" />
          ) : (
            <Menu size={20} aria-hidden="true" />
          )}
        </button>

        <nav
          className={`landing-nav ${isMobileMenuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          <a href="#features" onClick={closeMobileMenu}>
            Features
          </a>
          <a href="#how-it-works" onClick={closeMobileMenu}>
            How it works
          </a>
          <a href="#privacy" onClick={closeMobileMenu}>
            Privacy
          </a>
        </nav>

        <div className="landing-header-actions">
          <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} />

          <Link
            className="landing-sign-in"
            to="/login"
            onClick={closeMobileMenu}
          >
            Sign in
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export default LandingHeader;
