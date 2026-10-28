import { useEffect, useRef } from "react";
import {
  ListOrdered,
  Package,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react";

function SalesLayout({
  products = [],
  services = [],
  canSellProducts = true,
  canSellServices = true,
  lineItems = [],
  onAddLine,
  onChangeLine,
  onRemoveLine,
}) {
  const selectedItemCount = lineItems.reduce(
    (count, line) =>
      line.productId || line.serviceId
        ? count + (Number(line.quantity) || 0)
        : count,
    0,
  );
  const hasEmptyLine = lineItems.some((line) =>
    line.type === "service" ? !line.serviceId : !line.productId,
  );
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
          {lineItems.map((line, index) => {
            const isService = line.type === "service";
            const items = isService ? services : products;

            return (
              <div className="sales-line-editor-row sales-line-grid" key={line.id}>
                <div className="sales-line-field">
                  <label htmlFor={"type-" + line.id}>Type</label>
                  <select
                    id={"type-" + line.id}
                    value={line.type}
                    onChange={(event) =>
                      onChangeLine(line.id, "type", event.target.value)
                    }
                  >
                    {canSellProducts && <option value="product">Product</option>}
                    {canSellServices && <option value="service">Service</option>}
                  </select>
                </div>

                <div className="sales-line-field">
                  <label htmlFor={"item-" + line.id}>Item</label>
                  <select
                    id={"item-" + line.id}
                    value={isService ? line.serviceId : line.productId}
                    onChange={(event) =>
                      onChangeLine(line.id, "itemId", event.target.value)
                    }
                  >
                    <option value="">
                      {isService ? "Choose a service" : "Choose a product"}
                    </option>
                    {items.map((item) => (
                      <option
                        key={item.id}
                        value={item.id}
                        disabled={
                          !isService && Number(item.stock) < 1
                        }
                      >
                        {isService
                          ? item.name
                          : `${item.name} · ${item.stock} in stock`}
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
                  <label htmlFor={"price-" + line.id}>
                    {isService ? "Price for this job" : "Unit price"}
                  </label>
                  <input
                    id={"price-" + line.id}
                    type="number"
                    min="0"
                    step="0.01"
                    value={line.unitPrice}
                    placeholder={isService ? "Enter price" : ""}
                    required={isService}
                    onChange={(event) =>
                      onChangeLine(line.id, "unitPrice", event.target.value)
                    }
                  />
                </div>

                {isService && (
                  <label
                    className="sales-service-description-field"
                    htmlFor={"description-" + line.id}
                  >
                    <span className="sales-service-description-label">
                      <Wrench size={14} aria-hidden="true" />
                      Work description
                    </span>
                    <textarea
                      id={"description-" + line.id}
                      rows="2"
                      value={line.description}
                      onChange={(event) =>
                        onChangeLine(line.id, "description", event.target.value)
                      }
                      placeholder="Describe the work completed; this appears on the receipt."
                      maxLength={240}
                      required
                    />
                  </label>
                )}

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
            );
          })}
        </div>

        <button
          className="sales-add-line-button"
          type="button"
          onClick={onAddLine}
          disabled={hasEmptyLine}
          title={
            hasEmptyLine
              ? "Choose an item on the current line first."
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
            <small>Products update stock; services do not use stock.</small>
          </p>
        </div>
      </div>
    </section>
  );
}

export default SalesLayout;