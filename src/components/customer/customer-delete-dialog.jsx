import { Trash2, X } from "lucide-react";

function CustomerDeleteDialog({ customer, onCancel, onConfirm }) {
  return (
    <div
      className="customer-delete-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="customer-delete-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="customer-delete-title"
        aria-describedby="customer-delete-description"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="customer-delete-header">
          <span className="customer-delete-icon">
            <Trash2 size={22} aria-hidden="true" />
          </span>

          <button
            className="customer-delete-close"
            type="button"
            aria-label="Cancel deletion"
            onClick={onCancel}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <h2 id="customer-delete-title">Delete this customer?</h2>

        <p id="customer-delete-description">
          This will remove <strong>{customer.name}</strong> from your customer
          list. This action cannot be undone.
        </p>

        <div className="customer-delete-actions">
          <button
            className="customer-delete-cancel"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className="customer-delete-confirm"
            type="button"
            onClick={onConfirm}
          >
            Delete customer
          </button>
        </div>
      </section>
    </div>
  );
}

export default CustomerDeleteDialog;
