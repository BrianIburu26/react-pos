import { ShoppingBag } from "lucide-react";
import { formatCurrency } from "../../../format-currency.js";

function SalesCart({
  cart,
  total,
  paymentMethod,
  onPaymentMethodChange,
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

  return (
    <div>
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
          <strong>Your sale is empty</strong>
          <p>Choose a product or service in Line items to get started.</p>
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

      <label className="sales-payment-field" htmlFor="sale-customer">
        Customer
        <select
          id="sale-customer"
          value={selectedCustomerId}
          onChange={(event) => onCustomerChange(event.target.value)}
        >
          <option value="">Walk-in customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </label>

      <label className="sales-payment-field" htmlFor="payment-method">
        Payment method
        <select
          id="payment-method"
          value={paymentMethod}
          onChange={(event) => onPaymentMethodChange(event.target.value)}
        >
          <option value="cash">Cash</option>
          <option value="mpesa">M-Pesa</option>
          <option value="card">Card</option>
        </select>
      </label>

      <div className="sales-cart-total">
        <span>Total due</span>
        <strong>{formatCurrency(total, currencySymbol)}</strong>
      </div>

      <button
        className="sales-complete-button"
        type="button"
        onClick={onCompleteSale}
        disabled={cart.length === 0 || isCompletingSale}
      >
        {isCompletingSale ? "Saving sale…" : "Complete sale"}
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
