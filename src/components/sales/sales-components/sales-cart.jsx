function SalesCart({ cart, total }) {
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

      <div className="sales-cart-total">
        <span>Total</span>
        <strong>KSh {total.toFixed(2)}</strong>
      </div>
    </div>
  );
}

export default SalesCart;
