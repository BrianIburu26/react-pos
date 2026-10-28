import { useState } from "react";
import usePosData from "../../../contexts/use-pos-data";

function formatMoney(amount) {
  return `KSh ${Number(amount).toFixed(2)}`;
}

function SalesReceipt({ sale, onClose }) {
  const { businessSettings } = usePosData();
  const [pdfError, setPdfError] = useState("");
  const saleDate = new Date(sale.completedAt).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  async function handleSavePdf() {
    setPdfError("");

    try {
      const { saveReceiptPdf } = await import("./save-receipt-pdf");
      saveReceiptPdf(sale, businessSettings);
    } catch {
      setPdfError("The PDF could not be created. Please try again.");
    }
  }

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
            onClick={handleSavePdf}
          >
            Save as PDF
          </button>

          <button type="button" className="receipt-close" onClick={onClose}>
            Close
          </button>
        </div>

        {pdfError && (
          <p className="receipt-pdf-error" role="alert">
            {pdfError}
          </p>
        )}

        <article
          className={`receipt-paper receipt-paper-${businessSettings.receiptWidth}`}
        >
          <header className="receipt-heading">
            <span className="receipt-brand-mark">C</span>
            <h2 id="receipt-title">{businessSettings.businessName}</h2>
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
            {businessSettings.includeContact && businessSettings.businessPhone && (
              <p>
                <span>Phone</span>
                <strong>{businessSettings.businessPhone}</strong>
              </p>
            )}
            {businessSettings.includeContact && businessSettings.businessEmail && (
              <p>
                <span>Email</span>
                <strong>{businessSettings.businessEmail}</strong>
              </p>
            )}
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
