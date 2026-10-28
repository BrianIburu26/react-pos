import { AlertTriangle } from "lucide-react";

function SalesDeleteDialog({ sale, onCancel, onConfirm }) {
  if (!sale) return null;

  return (
    <div
      className="sales-delete-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="sales-delete-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sales-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="sales-delete-icon">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>

        <p className="sales-delete-eyebrow">CONFIRM SALE REMOVAL</p>
        <h2 id="sales-delete-title">Delete this sale?</h2>
        <p className="sales-delete-copy">
          Receipt <strong>{sale.receiptNumber}</strong> will be removed from
          history and its sold quantities will be returned to inventory.
        </p>

        <div className="sales-delete-actions">
          <button className="sales-delete-cancel" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className="sales-delete-confirm" type="button" onClick={onConfirm}>
            Delete sale
          </button>
        </div>
      </section>
    </div>
  );
}

export default SalesDeleteDialog;
