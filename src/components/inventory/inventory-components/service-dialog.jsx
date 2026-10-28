import { Wrench, X } from "lucide-react";
import { useState } from "react";

function ServiceDialog({ service, error, onClose, onSave }) {
  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const isEditing = Boolean(service);

  function handleSubmit(event) {
    event.preventDefault();

    onSave({
      ...(service ?? {}),
      name: name.trim(),
      description: description.trim(),
    });
  }

  return (
    <div
      className="service-dialog-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="service-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="service-dialog-header">
          <span className="service-dialog-icon">
            <Wrench size={21} aria-hidden="true" />
          </span>
          <div>
            <p>SERVICE CATALOG</p>
            <h2 id="service-dialog-title">
              {isEditing ? "Edit service" : "Add a service"}
            </h2>
            <span>
              Service prices are entered during checkout, so each job can be
              priced individually.
            </span>
          </div>
          <button
            className="service-dialog-close"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <form className="service-form" onSubmit={handleSubmit}>
          <label>
            Service name
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Phone repair"
              maxLength={80}
              required
            />
          </label>

          <label>
            Service description
            <textarea
              rows="4"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what this service includes. This will appear on the receipt."
              maxLength={240}
              required
            />
          </label>

          {error && (
            <p className="service-form-error" role="alert">
              {error}
            </p>
          )}

          <footer className="service-form-actions">
            <button
              className="service-cancel-button"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="service-save-button" type="submit">
              {isEditing ? "Save changes" : "Add service"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default ServiceDialog;