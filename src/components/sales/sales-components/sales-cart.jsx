import { Banknote, ChevronDown, ShoppingBag, Tag } from "lucide-react";
import { formatCurrency } from "../../../format-currency.js";

function SalesCart({
  cart,
  offline = false,
  total,
  discount,
  onDiscountChange,
  cashReceived,
  onCashReceivedChange,
  paymentMethod,
  onPaymentMethodChange,
  mpesaCode,
  onMpesaCodeChange,
  customers,
  selectedCustomerId,
  onCustomerChange,
  onCompleteSale,
  checkoutError,
  isCompletingSale = false,
  currencySymbol = "KSh",
}) {
  const totalQuantity = cart.reduce(
    (quantity, item) => quantity + (Number(item.quantity) || 0),
    0,
  );

  const isCash = paymentMethod === "cash";
  const balance = cashReceived !== "" ? Math.max(0, Number(total.toFixed(2)) - Number(cashReceived)) : 0;
  const change = isCash && cashReceived !== "" ? Math.max(0, Number(cashReceived) - Number(total.toFixed(2))) : 0;

  return (
    <div className="product-cart-content">
      <div className="sales-cart-heading">
        <div>
          <p>ORDER SUMMARY</p>
          <h3>Current sale</h3>
        </div>
        <span className="sales-cart-item-count">
          {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="sales-cart-empty" role="status">
          <span className="sales-cart-empty-icon">
            <ShoppingBag size={20} aria-hidden="true" />
          </span>
          <div><strong>Your sale is empty</strong><p>Choose a product to get started.</p></div>
        </div>
      ) : (
        <ul
          className="sales-cart-list"
          role="region"
          aria-label="Current sale items"
          tabIndex={0}
        >
          {cart.map((item) => (
            <li className="sales-cart-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                {item.type === "service" && item.description && (
                  <small className="sales-cart-service-description">
                    {item.description}
                  </small>
                )}
                <p>
                  {item.type === "service" ? "Service · " : ""}
                  {item.quantity} × {formatCurrency(item.sellPrice, currencySymbol)}
                </p>
              </div>

              <strong>{formatCurrency(item.quantity * item.sellPrice, currencySymbol)}</strong>
            </li>
          ))}
        </ul>
      )}

      <section className="product-payment-card" aria-labelledby="product-payment-title">
        <div className="product-payment-heading">
          <Banknote size={18} aria-hidden="true" />
          <h4 id="product-payment-title">Payment details</h4>
        </div>
        <div className="product-payment-fields">
          <label className="sales-payment-field">
            Customer
            <select value={selectedCustomerId} onChange={(event) => onCustomerChange(event.target.value)}>
              <option value="">Walk-in customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </label>

          <label className="sales-payment-field">
            Payment method
            <select value={paymentMethod} onChange={(event) => onPaymentMethodChange(event.target.value)}>
              <option value="cash">Cash</option>
              <option value="mpesa">M-Pesa</option>
              <option value="card">Card</option>
            </select>
          </label>

          <label className="sales-payment-field sales-cash-field">
            {isCash ? "Cash received" : "Amount paid"}
            <span className="sales-cash-input">
              <span aria-hidden="true">{currencySymbol}</span>
              <input type="number" min="0" step="0.01" placeholder={total.toFixed(2)}
                value={cashReceived} onChange={(event) => onCashReceivedChange(event.target.value)} />
            </span>
            <small>Leave blank for full payment.</small>
          </label>

          {paymentMethod === "mpesa" && (
            <label className="sales-payment-field checkout-mpesa-field">
              M-Pesa transaction code
              <input value={mpesaCode} onChange={(event) => onMpesaCodeChange(event.target.value.toUpperCase())}
                autoCapitalize="characters" spellCheck={false} maxLength={32} placeholder="Confirmation code" />
              <small>Optional. From the M-Pesa confirmation.</small>
            </label>
          )}
        </div>

        {onDiscountChange && (
          <details className="product-discount-details">
            <summary>
              <Tag size={16} aria-hidden="true" />
              <span>{Number(discount) > 0 ? "Discount applied" : "Add discount"}</span>
              {Number(discount) > 0 && <strong>−{formatCurrency(Number(discount), currencySymbol)}</strong>}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <label className="sales-payment-field">
              Discount amount
              <span className="sales-cash-input">
                <span aria-hidden="true">{currencySymbol}</span>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={discount}
                  onChange={(event) => onDiscountChange(event.target.value)} />
              </span>
            </label>
          </details>
        )}
      </section>

      <div className="sales-cart-total">
        <span>Total due</span>
        <strong>{formatCurrency(total, currencySymbol)}</strong>
      </div>

      {balance > 0 && (
        <div className="sales-cart-total">
          <span>Balance due</span><strong>{formatCurrency(balance, currencySymbol)}</strong>
        </div>
      )}

      {change > 0 && (
        <div className="sales-cash-change" role="status">
          <span><Banknote size={17} aria-hidden="true" /> Change due</span>
          <strong>{formatCurrency(change, currencySymbol)}</strong>
        </div>
      )}

      <button
        className="sales-complete-button"
        type="button"
        onClick={onCompleteSale}
        disabled={cart.length === 0 || isCompletingSale}
      >
        {isCompletingSale ? "Saving sale…" : offline ? "Queue cash sale" : "Complete sale"}
      </button>

      {checkoutError && (
        <p className="sales-checkout-error" role="alert">
          {checkoutError}
        </p>
      )}
    </div>
  );
}

export default SalesCart;
