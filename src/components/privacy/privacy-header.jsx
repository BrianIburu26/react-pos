function PrivacyHeader({ theme, onThemeChange }) {
  return (
    <header className="privacy-header">
      <a className="privacy-brand" href="/" aria-label="Counter POS home">
        <span className="privacy-brand-mark" aria-hidden="true">C</span>
        <span>Counter <strong>POS</strong></span>
      </a>
      <nav className="privacy-header-nav" aria-label="Page navigation">
        <a href="#privacy-details">Privacy details</a>
        <label className="privacy-theme-picker">
          <span>Theme</span>
          <select
            value={theme}
            onChange={(event) => onThemeChange?.(event.target.value)}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <a className="privacy-sign-in" href="/">
          Back to POS <span aria-hidden="true">→</span>
        </a>
      </nav>
    </header>
  );
}

export default PrivacyHeader;
