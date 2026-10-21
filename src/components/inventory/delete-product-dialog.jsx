function DeleteProductDialog({ product, onCancel, onConfirm }) {
  return (
    <div
      className="product-dialog-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="delete-product-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="delete-dialog-icon" aria-hidden="true">
          !
        </span>

        <h2 id="delete-dialog-title">Delete this product?</h2>

        <p>
          <strong>{product.name}</strong> will be removed from this demo
          inventory.
        </p>

        <div className="delete-dialog-actions">
          <button type="button" onClick={onCancel}>
            Keep product
          </button>

          <button
            className="delete-dialog-confirm"
            type="button"
            onClick={onConfirm}
          >
            Delete product
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteProductDialog;
