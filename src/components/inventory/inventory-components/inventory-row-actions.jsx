import { Pencil, Trash2 } from "lucide-react";

function InventoryRowActions({ product, onRequestEdit, onRequestDelete }) {
  return (
    <div className="inventory-row-actions">
      <button
        className="product-edit-button"
        type="button"
        aria-label={`Edit ${product.name}`}
        onClick={() => onRequestEdit(product)}
      >
        <Pencil size={16} aria-hidden="true" />
        <span>Edit</span>
      </button>

      <button
        className="product-delete-button"
        type="button"
        aria-label={`Delete ${product.name}`}
        onClick={() => onRequestDelete(product)}
      >
        <Trash2 size={16} aria-hidden="true" />
        <span>Delete</span>
      </button>
    </div>
  );
}

export default InventoryRowActions;
