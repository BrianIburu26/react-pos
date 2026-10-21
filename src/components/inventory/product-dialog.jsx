import { PackagePlus, X } from "lucide-react";
import ProductForm from "./product-form";

function ProductDialog({ product, onClose, onAddProduct, onUpdateProduct }) {
  const isEditing = Boolean(product);

  return (
    <div
      className="product-dialog-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="product-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        aria-describedby="product-dialog-description"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="product-dialog-header">
          <div className="product-dialog-heading">
            <span className="product-dialog-icon">
              <PackagePlus size={23} aria-hidden="true" />
            </span>

            <div>
              <p>{isEditing ? "EDIT PRODUCT" : "INVENTORY"}</p>

              <h2 id="product-dialog-title">
                {isEditing ? "Edit product" : "Add a new product"}
              </h2>

              <p
                className="product-dialog-description"
                id="product-dialog-description"
              >
                {isEditing
                  ? "Update the product, pricing and stock details."
                  : "Enter the product, pricing and stock details."}
              </p>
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

        <ProductForm
          key={product?.id ?? "new-product"}
          product={product}
          onAddProduct={onAddProduct}
          onUpdateProduct={onUpdateProduct}
        />
      </section>
    </div>
  );
}

export default ProductDialog;
