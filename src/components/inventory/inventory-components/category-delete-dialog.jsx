import { AlertTriangle, X } from "lucide-react";

function CategoryDeleteDialog({
  category,
  productCount,
  onCancel,
  onConfirm,
}) {
  if (!category) return null;

  const isInUse = productCount > 0;

  return (
    <div
      className="category-dialog-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="category-delete-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="category-dialog-close"
          type="button"
          aria-label="Close dialog"
          onClick={onCancel}
        >
          <X size={19} aria-hidden="true" />
        </button>

        <span className="category-delete-icon">
          <AlertTriangle size={21} aria-hidden="true" />
        </span>

        <p className="category-dialog-eyebrow">CONFIRM DELETE</p>
        <h2 id="category-delete-title">Delete “{category.name}”?</h2>

        {isInUse ? (
          <p>
            This category is used by <strong>{productCount}</strong>{" "}
            {productCount === 1 ? "product" : "products"}. Move those products
            to another category before deleting it.
          </p>
        ) : (
          <p>This category will be removed from your inventory setup.</p>
        )}

        <div className="category-form-actions">
          <button
            className="category-cancel-button"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="category-confirm-delete"
            type="button"
            onClick={onConfirm}
            disabled={isInUse}
          >
            Delete category
          </button>
        </div>
      </section>
    </div>
  );
}

export default CategoryDeleteDialog;