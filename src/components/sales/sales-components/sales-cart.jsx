function SalesCart({
  cart,
  total,
  paymentMethod,
  onPaymentMethodChange,
  onCompleteSale,
  completedSale,
  checkoutError,
}) {
  return (
    <div>
      <h3>Sale summary</h3>

      {cart.length === 0 ? (
        <p>Select a product to see it in the sale summary.</p>
      ) : (
        <ul className="sales-cart-list">
          {cart.map((item) => (
            <li className="sales-cart-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>
                  {item.quantity} × KSh {item.sellPrice.toFixed(2)}
                </p>
              </div>

              <strong>KSh {(item.quantity * item.sellPrice).toFixed(2)}</strong>
            </li>
          ))}
        </ul>
      )}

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
        <span>Total</span>
        <strong>KSh {total.toFixed(2)}</strong>
      </div>
      <button
        className="sales-complete-button"
        type="button"
        onClick={onCompleteSale}
        disabled={cart.length === 0}
      >
        Complete sale
      </button>

      {checkoutError && (
        <p className="sales-checkout-error" role="alert">
          {checkoutError}
        </p>
      )}

      {completedSale && (
        <p className="sales-checkout-success" role="status">
          Sale {completedSale.number} completed.
        </p>
      )}
    </div>
  );
}

export default SalesCart;
