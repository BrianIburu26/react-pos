import { PackagePlus, X } from "lucide-react";
import ProductForm from "./product-form";

function ProductDialog({ onClose, onAddProduct }) {
  return (
    <div
      className="product-dialog-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <section
        className="product-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="product-dialog-header">
          <div className="product-dialog-heading">
            <span className="product-dialog-icon">
              <PackagePlus size={23} aria-hidden="true" />
            </span>

            <div>
              <p>INVENTORY</p>
              <h2 id="product-dialog-title">Add a new product</h2>
              <span className="product-dialog-description">
                Enter the product, pricing and stock details.
              </span>
            </div>
          </div>

          <button
            className="product-dialog-close"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <ProductForm onAddProduct={onAddProduct} />
      </section>
    </div>
  );
}

export default ProductDialog;
