import { useState } from "react";
import { ThemeIcon } from "./signin-icons";

const themeOptions = [
  { mode: "system", label: "System" },
  { mode: "light", label: "Light" },
  { mode: "dark", label: "Dark" },
];

function SignInThemePicker({ theme, onThemeChange }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div
      className="signin-theme-control"
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <button
        className="signin-theme-trigger"
        type="button"
        aria-label={`Appearance theme: ${theme}`}
        aria-expanded={isOpen}
        aria-controls="signin-theme-menu"
        onClick={() => setIsOpen((open) => !open)}
      >
        <ThemeIcon mode={theme} />
        <span>{theme[0].toUpperCase() + theme.slice(1)}</span>
        <svg
          className="signin-theme-chevron"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        className="signin-theme-menu"
        id="signin-theme-menu"
        role="group"
        aria-label="Choose appearance theme"
        hidden={!isOpen}
      >
        <p>Appearance</p>
        {themeOptions.map(({ mode, label }) => (
          <button
            className="signin-theme-option"
            key={mode}
            type="button"
            aria-pressed={theme === mode}
            onClick={() => {
              onThemeChange?.(mode);
              setIsOpen(false);
            }}
          >
            <ThemeIcon mode={mode} />
            <span>{label}</span>
            <svg
              className="signin-theme-check"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="m5 12 4.5 4.5L19 7" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SignInThemePicker;
