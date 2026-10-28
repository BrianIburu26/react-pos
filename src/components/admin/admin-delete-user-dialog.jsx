import { AlertTriangle, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

function AdminDeleteUserDialog({ user, onCancel, onConfirm, isDeleting }) {
  const [confirmationEmail, setConfirmationEmail] = useState("");

  useEffect(() => {
    if (!user) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape" && !isDeleting) onCancel();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [user, isDeleting, onCancel]);

  if (!user) return null;

  const emailMatches =
    confirmationEmail.trim().toLowerCase() === user.email.toLowerCase();

  function handleSubmit(event) {
    event.preventDefault();
    if (emailMatches) onConfirm(confirmationEmail.trim());
  }

  return (
    <div className="admin-dialog-backdrop" role="presentation" onClick={isDeleting ? undefined : onCancel}>
      <section
        className="admin-dialog admin-user-delete-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-delete-user-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="admin-dialog-header">
          <div className="admin-dialog-heading-icon is-danger">
            <AlertTriangle size={20} aria-hidden="true" />
          </div>
          <div>
            <p>PERMANENT ACCOUNT REMOVAL</p>
            <h2 id="admin-delete-user-title">Delete this user and their data?</h2>
          </div>
          <button className="admin-dialog-close" type="button" aria-label="Close dialog" onClick={onCancel} disabled={isDeleting}>
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="admin-delete-warning">
            <strong>{user.fullName || "Unnamed user"}</strong>
            <span>{user.email}</span>
            <p>This permanently removes the sign-in account, workspaces owned by this user, and their sales, products, customers, expenses, and related records. This cannot be undone.</p>
          </div>

          <label className="admin-delete-confirm-field">
            Type the user’s email to confirm
            <input
              autoFocus
              type="email"
              value={confirmationEmail}
              onChange={(event) => setConfirmationEmail(event.target.value)}
              placeholder={user.email}
              required
            />
          </label>

          <footer className="admin-dialog-actions">
            <button type="button" className="admin-secondary-button" onClick={onCancel} disabled={isDeleting}>Cancel</button>
            <button type="submit" className="admin-user-delete-confirm" disabled={isDeleting || !emailMatches}>
              <Trash2 size={16} aria-hidden="true" />
              {isDeleting ? "Deleting account…" : "Permanently delete"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default AdminDeleteUserDialog;

