import { useEffect, useRef } from "react";
import { ListOrdered, Package, Plus, Trash2 } from "lucide-react";

function SalesLayout({
  products,
  lineItems,
  onAddLine,
  onChangeLine,
  onRemoveLine,
}) {
  const selectedItemCount = lineItems.reduce(
    (count, line) =>
      line.productId ? count + (Number(line.quantity) || 0) : count,
    0,
  );
  const hasEmptyLine = lineItems.some((line) => !line.productId);
  const lineListRef = useRef(null);
  const previousLineCount = useRef(lineItems.length);

  useEffect(() => {
    const previousCount = previousLineCount.current;
    previousLineCount.current = lineItems.length;

    if (lineItems.length > previousCount && lineListRef.current) {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      lineListRef.current.scrollTo({
        top: lineListRef.current.scrollHeight,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [lineItems.length]);

  return (
    <section className="sales-line-items">
      <header className="sales-line-items-heading">
        <span className="sales-line-items-icon">
          <ListOrdered size={20} aria-hidden="true" />
        </span>
        <h3>Line items</h3>
        <span className="sales-line-items-count">
          {selectedItemCount} {selectedItemCount === 1 ? "item" : "items"}
        </span>
      </header>

      <div className="sales-line-editor">
        <div
          className="sales-line-list"
          ref={lineListRef}
          role="region"
          aria-label="Sale line items"
          tabIndex={0}
        >
          {lineItems.map((line, index) => (
            <div className="sales-line-editor-row sales-line-grid" key={line.id}>
              <div className="sales-line-field">
                <label>Type</label>
                <span className="sales-type-badge">Product</span>
              </div>

              <div className="sales-line-field">
                <label htmlFor={"product-" + line.id}>Item</label>
                <select
                  id={"product-" + line.id}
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
                <label htmlFor={"quantity-" + line.id}>Qty</label>
                <input
                  id={"quantity-" + line.id}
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
                <label htmlFor={"price-" + line.id}>Unit price</label>
                <input
                  id={"price-" + line.id}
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
                aria-label={"Remove line " + (index + 1)}
              >
                <Trash2 size={16} aria-hidden="true" />
                Remove
              </button>
            </div>
          ))}
        </div>

        <button
          className="sales-add-line-button"
          type="button"
          onClick={onAddLine}
          disabled={hasEmptyLine}
          title={
            hasEmptyLine
              ? "Choose a product on the current line first."
              : "Add another sale line"
          }
        >
          <Plus size={17} aria-hidden="true" />
          Add line
        </button>

        <div className="sales-line-items-note">
          <span>
            <Package size={17} aria-hidden="true" />
          </span>
          <p>
            <strong>Stock-aware checkout</strong>
            <small>Stock changes after you complete the sale.</small>
          </p>
        </div>
      </div>
    </section>
  );
}

export default SalesLayout;
