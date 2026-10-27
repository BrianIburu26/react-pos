import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Menu,
  Monitor,
  Moon,
  Store,
  Sun,
  X,
} from "lucide-react";

const themeOptions = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "system", label: "System", Icon: Monitor },
  { value: "dark", label: "Dark", Icon: Moon },
];

function LandingHeader({ theme, onThemeChange }) {
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeTheme =
    themeOptions.find((option) => option.value === theme) ?? themeOptions[1];

  const ActiveThemeIcon = activeTheme.Icon;

  function chooseTheme(value) {
    onThemeChange(value);
    setIsThemeMenuOpen(false);
  }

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
          <div className="landing-theme-control">
            <button
              className="landing-theme-button"
              type="button"
              aria-label={`Current theme: ${activeTheme.label}. Choose a theme`}
              aria-expanded={isThemeMenuOpen}
              aria-controls="landing-theme-options"
              title={`Theme: ${activeTheme.label}`}
              onClick={() => setIsThemeMenuOpen((isOpen) => !isOpen)}
            >
              <ActiveThemeIcon size={19} aria-hidden="true" />
            </button>

            {isThemeMenuOpen && (
              <div
                className="landing-theme-menu"
                id="landing-theme-options"
                role="group"
                aria-label="Choose theme"
              >
                {themeOptions.map(({ value, label, Icon }) => (
                  <button
                    className={`landing-theme-option ${
                      theme === value ? "active" : ""
                    }`}
                    key={value}
                    type="button"
                    aria-pressed={theme === value}
                    onClick={() => chooseTheme(value)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{label}</span>
                    {theme === value && (
                      <Check
                        className="landing-theme-check"
                        size={16}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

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
