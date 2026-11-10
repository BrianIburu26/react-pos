import { ArrowLeft } from "lucide-react";
import ThemeSwitcher from "../shared/theme-switcher.jsx";

function PrivacyHeader({ theme, onThemeChange }) {
  return (
    <header className="privacy-header">
      <a className="privacy-brand" href="/" aria-label="Counter POS home">
        <span className="privacy-brand-mark" aria-hidden="true">C</span>
        <span>Counter <strong>POS</strong></span>
      </a>
      <nav className="privacy-header-nav" aria-label="Page navigation">
        <a href="#privacy-details">Privacy details</a>
        <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} />
        <a
          className="tw:inline-flex tw:min-h-11 tw:shrink-0 tw:items-center tw:gap-1.5 tw:whitespace-nowrap tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-2.5 tw:text-xs tw:font-semibold tw:text-brayo-ink tw:no-underline tw:hover:bg-brayo-page tw:sm:px-4 tw:sm:text-sm"
          href="/"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to POS
        </a>
      </nav>
    </header>
  );
}

export default PrivacyHeader;
