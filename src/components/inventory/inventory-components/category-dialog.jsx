import { Tag, X } from "lucide-react";
import { useState } from "react";

function CategoryDialog({ category, error, onClose, onSave }) {
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const isEditing = Boolean(category);

  function handleSubmit(event) {
    event.preventDefault();

    onSave({
      ...(category ?? {}),
      name: name.trim(),
      description: description.trim(),
    });
  }

  return (
    <div
      className="category-dialog-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="category-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="category-dialog-header">
          <span className="category-dialog-icon">
            <Tag size={21} aria-hidden="true" />
          </span>

          <div>
            <p>PRODUCT ORGANIZATION</p>
            <h2 id="category-dialog-title">
              {isEditing ? "Edit category" : "Create a category"}
            </h2>
            <span>
              {isEditing
                ? "Update the name or description."
                : "Group similar products to keep your inventory organized."}
            </span>
          </div>

          <button
            className="category-dialog-close"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <form className="category-form" onSubmit={handleSubmit}>
          <label>
            Category name
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Accessories"
              maxLength={60}
              required
            />
          </label>

          <label>
            <span className="category-label-text">
              Description <small>(optional)</small>
            </span>
            <textarea
              rows="3"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What products belong in this category?"
              maxLength={180}
            />
          </label>

          {error && (
            <p className="category-form-error" role="alert">
              {error}
            </p>
          )}

          <footer className="category-form-actions">
            <button
              className="category-cancel-button"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="category-save-button" type="submit">
              {isEditing ? "Save changes" : "Create category"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default CategoryDialog;