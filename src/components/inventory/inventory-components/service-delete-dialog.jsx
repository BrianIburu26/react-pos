import { Trash2, X } from "lucide-react";

function ServiceDeleteDialog({ service, onCancel, onConfirm }) {
  if (!service) return null;

  return (
    <div
      className="service-dialog-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="service-delete-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="service-dialog-close"
          type="button"
          aria-label="Close dialog"
          onClick={onCancel}
        >
          <X size={19} aria-hidden="true" />
        </button>

        <span className="service-delete-icon">
          <Trash2 size={20} aria-hidden="true" />
        </span>
        <p className="service-delete-eyebrow">CONFIRM DELETE</p>
        <h2 id="service-delete-title">Remove this service?</h2>
        <p>
          <strong>{service.name}</strong> will no longer be available to add to
          new sales. Completed receipts will keep their saved details.
        </p>

        <div className="service-form-actions">
          <button
            className="service-cancel-button"
            type="button"
            onClick={onCancel}
          >
            Keep service
          </button>
          <button
            className="service-confirm-delete"
            type="button"
            onClick={onConfirm}
          >
            Delete service
          </button>
        </div>
      </section>
    </div>
  );
}

export default ServiceDeleteDialog;