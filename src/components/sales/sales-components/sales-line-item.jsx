import { Trash2, Wrench } from "lucide-react";

function SalesLineItem({
  line,
  index,
  products,
  services,
  canSellProducts,
  canSellServices,
  onChangeLine,
  onRemoveLine,
}) {
  const isService = line.type === "service";
  const items = isService ? services : products;

  return (
    <div className="sales-line-editor-row sales-line-grid">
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
              disabled={!isService && Number(item.stock) < 1}
            >
              {isService
                ? item.name
                : item.name + " · " + item.stock + " in stock"}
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
}

export default SalesLineItem;
