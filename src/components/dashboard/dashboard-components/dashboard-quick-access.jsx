import { useState } from "react";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import dashboardNavigation from "../dashboard-navigation";

const shortcutOptions = dashboardNavigation.filter(
  (item) => item.id !== "dashboard",
);

function DashboardQuickAccess({ quickAccess, onChangeQuickAccess }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [draftShortcuts, setDraftShortcuts] = useState(quickAccess);

  const selectedItems = shortcutOptions.filter((item) =>
    quickAccess.includes(item.id),
  );

  function openPicker() {
    setDraftShortcuts(quickAccess);
    setIsPickerOpen(true);
  }

  function toggleShortcut(shortcutId) {
    setDraftShortcuts((current) =>
      current.includes(shortcutId)
        ? current.filter((id) => id !== shortcutId)
        : [...current, shortcutId],
    );
  }

  function saveShortcuts() {
    onChangeQuickAccess(draftShortcuts);
    setIsPickerOpen(false);
  }

  return (
    <>
      <section className="dashboard-quick-access" aria-labelledby="quick-access-title">
        <div className="dashboard-quick-access-heading">
          <div>
            <p className="dashboard-quick-access-eyebrow">YOUR WORKSPACE</p>
            <h2 id="quick-access-title">Quick access</h2>
            <p>Keep your most-used sections close at hand.</p>
          </div>

          <button
            className="dashboard-shortcuts-edit"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={isPickerOpen}
            onClick={openPicker}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Customize
          </button>
        </div>

        {selectedItems.length > 0 ? (
          <nav className="dashboard-shortcut-links" aria-label="Quick access">
            {selectedItems.map(({ id, label, Icon, path }) => (
              <Link className="dashboard-shortcut-link" key={id} to={path}>
                <span className="dashboard-shortcut-icon">
                  <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="dashboard-shortcut-copy">
                  <strong>{label}</strong>
                  <small>Open section</small>
                </span>
                <ArrowUpRight
                  className="dashboard-shortcut-arrow"
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            ))}
          </nav>
        ) : (
          <div className="dashboard-shortcuts-empty">
            <p>No shortcuts selected yet. Choose the sections you use most.</p>
            <button type="button" onClick={openPicker}>
              Choose shortcuts
            </button>
          </div>
        )}
      </section>

      {isPickerOpen && (
        <div
          className="dashboard-shortcuts-backdrop"
          role="presentation"
          onClick={() => setIsPickerOpen(false)}
        >
          <section
            className="dashboard-shortcuts-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-shortcuts-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="dashboard-shortcuts-dialog-heading">
              <div>
                <p>PERSONALIZE YOUR DASHBOARD</p>
                <h2 id="dashboard-shortcuts-title">Choose quick access links</h2>
                <span>Select the sections you want to reach faster.</span>
              </div>
              <button
                className="dashboard-shortcuts-close"
                type="button"
                aria-label="Close shortcut settings"
                onClick={() => setIsPickerOpen(false)}
              >
                ×
              </button>
            </header>

            <div className="dashboard-shortcut-options">
              {shortcutOptions.map(({ id, label, Icon }) => (
                <label className="dashboard-shortcut-option" key={id}>
                  <input
                    type="checkbox"
                    checked={draftShortcuts.includes(id)}
                    onChange={() => toggleShortcut(id)}
                  />
                  <span className="dashboard-shortcut-option-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="dashboard-shortcut-option-label">
                    {label}
                  </span>
                </label>
              ))}
            </div>

            <footer className="dashboard-shortcuts-dialog-actions">
              <button
                className="dashboard-shortcuts-cancel"
                type="button"
                onClick={() => setIsPickerOpen(false)}
              >
                Cancel
              </button>
              <button
                className="dashboard-shortcuts-save"
                type="button"
                onClick={saveShortcuts}
              >
                Save shortcuts
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}

export default DashboardQuickAccess;
