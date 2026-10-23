const paymentLabels = {
  cash: "Cash",
  mpesa: "M-Pesa",
  card: "Card",
};

function SalesReceipt({ sale, onClose }) {
  return (
    <div
      className="receipt-modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="sales-receipt"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="receipt-actions">
          <button type="button" onClick={onClose}>
            Close
          </button>

          <button type="button" onClick={() => window.print()}>
            Print receipt
          </button>
        </div>

        <article className="receipt-paper">
          <header className="receipt-heading">
            <p className="receipt-kicker">SALE RECEIPT</p>
            <h2 id="receipt-title">Counter POS</h2>
            <p>Thank you for your purchase</p>
          </header>

          <div className="receipt-details">
            <p>
              <span>Receipt</span>
              <strong>{sale.number}</strong>
            </p>
            <p>
              <span>Date</span>
              <strong>{sale.completedAt}</strong>
            </p>
            <p>
              <span>Payment</span>
              <strong>{paymentLabels[sale.paymentMethod]}</strong>
            </p>
          </div>

          <table className="receipt-items">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {sale.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>{Number(item.sellPrice).toFixed(2)}</td>
                  <td>
                    {(Number(item.sellPrice) * Number(item.quantity)).toFixed(
                      2,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="receipt-total">
            <span>Total</span>
            <strong>KSh {Number(sale.total).toFixed(2)}</strong>
          </div>

          <footer className="receipt-footer">
            <p>Thank you. Come again!</p>
          </footer>
        </article>
      </section>
    </div>
  );
}

export default SalesReceipt;
