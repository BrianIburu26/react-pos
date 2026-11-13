import { useDraftField } from "./offline-checkout.js";
import { useRef, useState } from "react";
import { ArrowRight, Banknote, Plus, Trash2, Wrench, X } from "lucide-react";
import "./advanced-service-checkout.css";
import SalesReceipt from "./sales-components/sales-receipt";
import { formatCurrency } from "../../format-currency.js";

function AdvancedServiceCheckout({
  services,
  products,
  customers,
  recordSale,
  currency,
  draftScope,
  offline = false,
}) {
  const paymentDrawer = useRef(null);
  const jobFields = useRef(null);
  const [serviceId, setServiceId] = useDraftField(draftScope, "serviceId", "");
  const [description, setDescription] = useDraftField(
    draftScope,
    "description",
    "",
  );
  const [charge, setCharge] = useDraftField(draftScope, "charge", "");
  const [paid, setPaid] = useDraftField(draftScope, "paid", "");
  const [paymentMethod, setPaymentMethod] = useDraftField(
    draftScope,
    "paymentMethod",
    "cash",
  );
  const [mpesaCode, setMpesaCode] = useDraftField(draftScope, "mpesaCode", "");
  const [customerId, setCustomerId] = useDraftField(
    draftScope,
    "customerId",
    "",
  );
  const [status, setStatus] = useDraftField(draftScope, "status", "completed");
  const [entries, setEntries] = useDraftField(draftScope, "entries", []);
  const [attempt, setAttempt] = useState(null);
  const [pending, setPending] = useState(false);
  const [completedSale, setCompletedSale] = useState(null);
  const [message, setMessage] = useState("");
  const money = (value) => formatCurrency(value, currency);
  const cost = entries.reduce((total, entry) => {
    const unitCost =
      entry.kind === "inventory" || entry.kind === "retail"
        ? products.find((product) => product.id === entry.productId)?.buyPrice
        : entry.unitCost;
    return (
      total +
      Math.round(Number(entry.quantity) * Number(unitCost ?? 0) * 100) / 100
    );
  }, 0);
  const retailTotal = entries
    .filter((entry) => entry.kind === "retail")
    .reduce((sum, entry) => {
      const product = products.find((item) => item.id === entry.productId);
      return (
        sum +
        Math.round(
          Number(entry.quantity) * Number(product?.sellPrice ?? 0) * 100,
        ) /
          100
      );
    }, 0);
  const total = Number(charge) + retailTotal;
  const grossProfit = total - cost;
  const balance = Math.max(0, total - Number(paid));

  const change =
    paymentMethod === "cash" ? Math.max(0, Number(paid) - total) : 0;

  function updateEntry(id, patch) {
    setEntries((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry,
      ),
    );
  }

  function openPaymentDrawer() {
    const invalidField = jobFields.current.querySelector(":invalid");
    if (invalidField) {
      invalidField.reportValidity();
      return;
    }
    if (!attempt && !description.trim()) {
      setMessage("Enter a service description before continuing.");
      return;
    }
    setMessage("");
    paymentDrawer.current.showModal();
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const serviceCheckout = {
      serviceId,
      description: description.trim(),
      charge: Number(charge),
      amountPaid: Number(paid),
      paymentMethod,
      customerId: customerId || null,
      status,
      ...(paymentMethod === "mpesa" && mpesaCode.trim()
        ? { mpesaCode: mpesaCode.trim().toUpperCase() }
        : {}),
      parts: entries
        .filter((entry) => entry.kind === "inventory")
        .map(({ productId, quantity }) => ({
          productId,
          quantity: Number(quantity),
        })),
      products: entries
        .filter((entry) => entry.kind === "retail")
        .map(({ productId, quantity }) => ({
          productId,
          quantity: Number(quantity),
        })),
      costs: entries
        .filter(
          (entry) => entry.kind !== "inventory" && entry.kind !== "retail",
        )
        .map(({ kind, description, quantity, unitCost }) => ({
          kind,
          description: description.trim(),
          quantity: Number(quantity),
          unitCost: Number(unitCost),
        })),
    };
    if (!attempt && !serviceCheckout.description) {
      setMessage("Enter a service description before saving.");
      return;
    }
    if (
      !attempt &&
      (serviceCheckout.parts.length + serviceCheckout.products.length > 99 ||
        serviceCheckout.costs.length > 100)
    ) {
      setMessage(
        "A service checkout supports up to 99 inventory and retail lines combined and 100 other costs.",
      );
      return;
    }
    const payload = attempt ?? {
      requestId: crypto.randomUUID(),
      serviceCheckout,
    };
    setAttempt(payload);
    setPending(true);
    setMessage("");
    try {
      const sale = await recordSale(payload, Number(total.toFixed(2)));
      if (!sale) {
        setMessage(
          "Checkout could not be confirmed. Retry to check the same transaction.",
        );
        return;
      }
      paymentDrawer.current.close();
      if (sale.queued) setMessage("Cash received. Sale pending sync.");
      else setCompletedSale(sale);
      setAttempt(null);
      setEntries([]);
      setServiceId("");
      setDescription("");
      setCharge("");
      setPaid("");
      setMpesaCode("");
      setCustomerId("");
      setStatus("completed");
    } catch (error) {
      setAttempt(null);
      setMessage(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="product-checkout-layout service-checkout">
        <section className="sales-line-items">
          <header className="sales-line-items-heading">
            <span className="sales-line-items-icon">
              <Wrench size={20} aria-hidden="true" />
            </span>
            <h3>Job details</h3>
          </header>
          <fieldset
            ref={jobFields}
            className="service-fields"
            disabled={Boolean(attempt)}
          >
            <label>
              Service
              <select
                value={serviceId}
                required
                onChange={(event) => {
                  const service = services.find(
                    (item) => item.id === event.target.value,
                  );
                  setServiceId(event.target.value);
                  setDescription(service?.description ?? "");
                  setCharge(service?.price ?? service?.sellPrice ?? "");
                }}
              >
                <option value="">Select service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Description{" "}
              <textarea
                required
                maxLength={1000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <label>
              Selling charge{" "}
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={charge}
                onChange={(event) => setCharge(event.target.value)}
              />
            </label>
            <label>
              Service status
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
              </select>
            </label>
            {entries.map((entry) => (
              <fieldset
                className="sales-line-editor-row service-cost"
                key={entry.id}
              >
                <label>
                  Cost type
                  <select
                    value={entry.kind}
                    onChange={(event) =>
                      updateEntry(entry.id, {
                        kind: event.target.value,
                        quantity: "1",
                      })
                    }
                  >
                    <option value="external">
                      Externally purchased product
                    </option>
                    <option value="inventory">Part included in service</option>
                    <option value="retail">Product to sell</option>
                    <option value="transport">Transport</option>
                    <option value="labour">Labour</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                {["inventory", "retail"].includes(entry.kind) ? (
                  <label>
                    {entry.kind === "retail"
                      ? "Product to sell"
                      : "Inventory part"}
                    <select
                      required
                      value={entry.productId}
                      onChange={(event) =>
                        updateEntry(entry.id, { productId: event.target.value })
                      }
                    >
                      <option value="">Select part</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.stock} in stock)
                          {entry.kind === "retail"
                            ? " · " + money(product.sellPrice)
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <>
                    <label>
                      Cost description{" "}
                      <input
                        required
                        maxLength={1000}
                        value={entry.description}
                        onChange={(event) =>
                          updateEntry(entry.id, {
                            description: event.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      Unit buying price{" "}
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={entry.unitCost}
                        onChange={(event) =>
                          updateEntry(entry.id, {
                            unitCost: event.target.value,
                          })
                        }
                      />
                    </label>
                  </>
                )}
                <label>
                  Quantity{" "}
                  <input
                    required
                    type="number"
                    min={
                      ["inventory", "retail"].includes(entry.kind) ? 1 : 0.01
                    }
                    step={
                      ["inventory", "retail"].includes(entry.kind) ? 1 : 0.01
                    }
                    value={entry.quantity}
                    onChange={(event) =>
                      updateEntry(entry.id, { quantity: event.target.value })
                    }
                  />
                </label>
                <button
                  className="service-remove-cost"
                  type="button"
                  onClick={() =>
                    setEntries((current) =>
                      current.filter((item) => item.id !== entry.id),
                    )
                  }
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Remove cost
                </button>
              </fieldset>
            ))}
            <button
              className="sales-add-line-button"
              type="button"
              onClick={() =>
                setEntries((current) => [
                  ...current,
                  {
                    id: crypto.randomUUID(),
                    kind: "external",
                    productId: "",
                    description: "",
                    unitCost: "",
                    quantity: "1",
                  },
                ])
              }
            >
              <Plus size={17} aria-hidden="true" /> Add cost
            </button>
            <button
              className="sales-add-line-button"
              type="button"
              onClick={() =>
                setEntries((current) => [
                  ...current,
                  {
                    id: crypto.randomUUID(),
                    kind: "retail",
                    productId: "",
                    description: "",
                    unitCost: "",
                    quantity: "1",
                  },
                ])
              }
            >
              <Plus size={17} aria-hidden="true" /> Add product to sell
            </button>
          </fieldset>
        </section>
        <div className="product-payment-launch">
          <div>
            <span>
              <Wrench size={17} aria-hidden="true" /> Current service
            </span>
            <strong>{money(total)}</strong>
          </div>
          <button
            className="sales-history-view-button"
            type="button"
            aria-haspopup="dialog"
            onClick={openPaymentDrawer}
          >
            Review &amp; pay <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        {message && !pending && (
          <p className="sales-checkout-error" role="status">
            {message}
          </p>
        )}
        <dialog
          className="product-checkout-drawer"
          ref={paymentDrawer}
          aria-label="Service checkout payment"
        >
          <div className="product-drawer-toolbar">
            <button
              className="sales-history-view-button"
              type="button"
              aria-label="Close payment drawer"
              onClick={() => paymentDrawer.current.close()}
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <form className="sales-cart-panel service-payment" onSubmit={submit}>
            <div className="sales-cart-heading">
              <div>
                <p>ORDER SUMMARY</p>
                <h3>Current service</h3>
              </div>
            </div>
            <fieldset
              className="service-payment-fields"
              disabled={Boolean(attempt)}
            >
              <label className="sales-payment-field">
                Customer
                <select
                  required={balance > 0}
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                >
                  <option value="">Walk-in customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="sales-payment-field">
                Payment method
                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  <option value="cash">Cash</option>
                  <option value="mpesa">M-Pesa</option>
                  <option value="card">Card</option>
                </select>
              </label>
              {paymentMethod === "mpesa" && (
                <label className="sales-payment-field checkout-mpesa-field">
                  M-Pesa transaction code
                  <input
                    value={mpesaCode}
                    onChange={(event) =>
                      setMpesaCode(event.target.value.toUpperCase())
                    }
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={32}
                    pattern="[A-Za-z0-9]+"
                    placeholder="Enter confirmation code"
                  />
                  <small>
                    Optional. Find it in the M-Pesa confirmation message.
                  </small>
                </label>
              )}
              <label className="sales-payment-field sales-cash-field">
                <span>
                  {paymentMethod === "cash" && (
                    <Banknote size={16} aria-hidden="true" />
                  )}
                  {paymentMethod === "cash" ? "Cash received" : "Amount paid"}
                </span>
                <span className="sales-cash-input">
                  <span aria-hidden="true">{currency}</span>
                  <input
                    required
                    type="number"
                    min="0"
                    max={paymentMethod === "cash" ? undefined : total}
                    step="0.01"
                    value={paid}
                    onChange={(event) => setPaid(event.target.value)}
                  />
                </span>
              </label>
            </fieldset>
            <dl className="service-totals">
              <div>
                <dt>Cost</dt>
                <dd>{money(cost)}</dd>
              </div>
              <div>
                <dt>Gross profit</dt>
                <dd>{money(grossProfit)}</dd>
              </div>
              <div>
                <dt>Margin</dt>
                <dd>
                  {total > 0
                    ? ((100 * grossProfit) / total).toFixed(2) + "%"
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>Balance</dt>
                <dd>{money(balance)}</dd>
              </div>
            </dl>
            <div className="sales-cart-total">
              <span>Sale total</span>
              <strong>{money(total)}</strong>
            </div>
            {change > 0 && (
              <div className="sales-cash-change" role="status">
                <span>
                  <Banknote size={17} aria-hidden="true" /> Change due
                </span>
                <strong>{money(change)}</strong>
              </div>
            )}
            <button
              className="sales-complete-button"
              type="submit"
              disabled={pending}
            >
              {pending
                ? "Saving service…"
                : attempt
                  ? "Retry checkout"
                  : offline
                    ? "Queue cash sale"
                    : "Save service checkout"}
            </button>
            {attempt && !pending && (
              <button
                type="button"
                onClick={() => {
                  setAttempt(null);
                  setMessage(
                    "Editing now. Retry the previous request before starting a different checkout if the sale may already have saved.",
                  );
                }}
              >
                Return to editing
              </button>
            )}
            {message && (
              <p className="sales-checkout-error" role="status">
                {message}
              </p>
            )}
          </form>
        </dialog>
      </div>
      {completedSale && (
        <SalesReceipt
          sale={completedSale}
          onClose={() => setCompletedSale(null)}
        />
      )}
    </>
  );
}

export default AdvancedServiceCheckout;
