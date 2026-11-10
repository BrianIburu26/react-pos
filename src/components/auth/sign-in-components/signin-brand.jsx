import { Link } from "react-router-dom";
import ThemeSwitcher from "../../shared/theme-switcher.jsx";

function SignInBrand({ businessName, theme, onThemeChange }) {
  return (
    <header className="signin-brand-row">
      <Link className="signin-brand" to="/" aria-label="Counter POS home">
        <span className="signin-brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 10.5 12 4l9 6.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9Z" />
            <path d="M8 21v-7h8v7M3 10.5h18" />
          </svg>
        </span>
        <span>{businessName}</span>
      </Link>

      <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} />
    </header>
  );
}

export default SignInBrand;
