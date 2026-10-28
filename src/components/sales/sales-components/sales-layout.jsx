import { ListOrdered, Plus, Trash2 } from "lucide-react";

function SalesLayout({
  products,
  lineItems,
  onAddLine,
  onChangeLine,
  onRemoveLine,
}) {
  return (
    <section className="sales-line-items">
      <header className="sales-line-items-heading">
        <span className="sales-line-items-icon">
          <ListOrdered size={20} aria-hidden="true" />
        </span>
        <h3>Line items</h3>
      </header>

      <div className="sales-line-editor">
        {lineItems.map((line) => (
          <div className="sales-line-editor-row sales-line-grid" key={line.id}>
            <div className="sales-line-field">
              <label>Type</label>
              <span className="sales-type-badge">Product</span>
            </div>

            <div className="sales-line-field">
              <label htmlFor={`product-${line.id}`}>Item</label>
              <select
                id={`product-${line.id}`}
                value={line.productId}
                onChange={(event) =>
                  onChangeLine(line.id, "productId", event.target.value)
                }
              >
                <option value="">Choose a product</option>
                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                    disabled={Number(product.stock) < 1}
                  >
                    {product.name} · {product.stock} in stock
                  </option>
                ))}
              </select>
            </div>

            <div className="sales-line-field">
              <label htmlFor={`quantity-${line.id}`}>Qty</label>
              <input
                id={`quantity-${line.id}`}
                type="number"
                min="1"
                step="1"
                value={line.quantity}
                onChange={(event) =>
                  onChangeLine(line.id, "quantity", event.target.value)
                }
              />
            </div>

            <div className="sales-line-field">
              <label htmlFor={`price-${line.id}`}>Unit price</label>
              <input
                id={`price-${line.id}`}
                type="number"
                min="0"
                step="0.01"
                value={line.unitPrice}
                onChange={(event) =>
                  onChangeLine(line.id, "unitPrice", event.target.value)
                }
              />
            </div>

            <button
              className="sales-remove-button"
              type="button"
              onClick={() => onRemoveLine(line.id)}
              aria-label="Remove line"
            >
              <Trash2 size={16} aria-hidden="true" />
              Remove
            </button>
          </div>
        ))}

        <button
          className="sales-add-line-button"
          type="button"
          onClick={onAddLine}
        >
          <Plus size={17} aria-hidden="true" />
          Add line
        </button>
      </div>
    </section>
  );
}

export default SalesLayout;
