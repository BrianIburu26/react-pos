import { saveReceiptPdf } from "./save-receipt-pdf";

function formatMoney(amount) {
  return `KSh ${Number(amount).toFixed(2)}`;
}

function SalesReceipt({ sale, onClose }) {
  const saleDate = new Date(sale.completedAt).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="receipt-overlay" onClick={onClose}>
      <section
        className="receipt-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="receipt-actions">
          <button type="button" onClick={() => window.print()}>
            Print receipt
          </button>

          <button
            className="receipt-save-button"
            type="button"
            onClick={() => saveReceiptPdf(sale, "Bravo Electronics")}
          >
            Save as PDF
          </button>

          <button type="button" className="receipt-close" onClick={onClose}>
            Close
          </button>
        </div>

        <article className="receipt-paper">
          <header className="receipt-heading">
            <span className="receipt-brand-mark">C</span>
            <h2 id="receipt-title">Counter POS</h2>
            <p>Thank you for shopping with us</p>
          </header>

          <div className="receipt-meta">
            <p>
              <span>Receipt</span>
              <strong>{sale.receiptNumber}</strong>
            </p>
            <p>
              <span>Date</span>
              <strong>{saleDate}</strong>
            </p>
            <p>
              <span>Customer</span>
              <strong>{sale.customerName}</strong>
            </p>
            <p>
              <span>Payment</span>
              <strong>{sale.paymentMethod}</strong>
            </p>
          </div>

          <div className="receipt-items">
            <div className="receipt-items-heading">
              <span>Item</span>
              <span>Total</span>
            </div>

            {sale.items.map((item) => (
              <div className="receipt-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.quantity} × {formatMoney(item.unitPrice)}
                  </small>
                </div>
                <strong>{formatMoney(item.lineTotal)}</strong>
              </div>
            ))}
          </div>

          <div className="receipt-total">
            <span>Total paid</span>
            <strong>{formatMoney(sale.total)}</strong>
          </div>

          <footer className="receipt-footer">
            <strong>PAID</strong>
            <p>Please come again!</p>
          </footer>
        </article>
      </section>
    </div>
  );
}

export default SalesReceipt;
