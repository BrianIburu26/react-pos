import InventoryRowActions from "./inventory-row-actions";
import { formatCurrency } from "../../../format-currency.js";

function InventoryRow({ product, currencySymbol = "KSh", onRequestEdit, onRequestDelete }) {
  return (
    <tr>
      <td className="inventory-image-cell">
        {product.imageUrl ? (
          <img
            className="inventory-product-image"
            src={product.imageUrl}
            alt=""
          />
        ) : (
          <span
            className="inventory-product-image-placeholder"
            aria-hidden="true"
          >
            ▧
          </span>
        )}
      </td>
      <td>{product.name}</td>
      <td>{product.category}</td>
      <td>{product.sku}</td>
      <td>{formatCurrency(product.buyPrice, currencySymbol)}</td>
      <td>{formatCurrency(product.sellPrice, currencySymbol)}</td>
      <td>{product.stock}</td>
      <td>
        <InventoryRowActions
          product={product}
          onRequestEdit={onRequestEdit}
          onRequestDelete={onRequestDelete}
        />
      </td>
    </tr>
  );
}

export default InventoryRow;
