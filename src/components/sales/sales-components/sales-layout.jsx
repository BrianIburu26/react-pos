import { useEffect, useRef } from "react";
import { ListOrdered, Package, Plus } from "lucide-react";
import SalesLineItem from "./sales-line-item";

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
          {lineItems.map((line, index) => (
            <SalesLineItem
              key={line.id}
              line={line}
              index={index}
              products={products}
              services={services}
              canSellProducts={canSellProducts}
              canSellServices={canSellServices}
              onChangeLine={onChangeLine}
              onRemoveLine={onRemoveLine}
            />
          ))}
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
