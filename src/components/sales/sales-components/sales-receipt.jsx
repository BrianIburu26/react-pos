import { useState } from "react";
import {
  Check,
  Download,
  Printer,
  ReceiptText,
  Store,
  X,
} from "lucide-react";
import usePosData from "../../../contexts/use-pos-data";
import { formatCurrency } from "../../../format-currency.js";

function formatPaymentMethod(method) {
  return String(method || "cash")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function SalesReceipt({ sale, onClose }) {
  const { businessSettings } = usePosData();
  const [pdfError, setPdfError] = useState("");
  const saleDate = new Date(sale.completedAt).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const receiptWidth = businessSettings.receiptWidth || "80mm";
  const itemCount = sale.items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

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
    <div className="receipt-overlay" role="presentation" onClick={onClose}>
      <section
        className="receipt-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="receipt-dialog-toolbar">
          <div className="receipt-toolbar-heading">
            <span className="receipt-toolbar-icon">
              <ReceiptText size={19} aria-hidden="true" />
            </span>
            <div>
              <strong>Sale complete</strong>
              <span>Receipt {sale.receiptNumber}</span>
            </div>
          </div>

          <div className="receipt-actions">
            <button
              className="receipt-print-button"
              type="button"
              onClick={() => window.print()}
            >
              <Printer size={16} aria-hidden="true" />
              Print
            </button>

            <button
              className="receipt-save-button"
              type="button"
              onClick={handleSavePdf}
            >
              <Download size={16} aria-hidden="true" />
              Save PDF
            </button>

            <button
              className="receipt-close"
              type="button"
              aria-label="Close receipt"
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {pdfError && (
          <p className="receipt-pdf-error" role="alert">
            {pdfError}
          </p>
        )}

        <article
          className={`receipt-paper receipt-paper-${receiptWidth}`}
          aria-label="Sales receipt"
        >
          <div className="receipt-paper-accent" aria-hidden="true" />

          <header className="receipt-heading">
            <span className="receipt-brand-mark">
              <Store size={21} strokeWidth={2} aria-hidden="true" />
            </span>
            <p className="receipt-eyebrow">OFFICIAL SALES RECEIPT</p>
            <h2 id="receipt-title">
              {businessSettings.businessName || "Counter POS"}
            </h2>
            <p className="receipt-thank-you">Thank you for shopping with us</p>
          </header>

          <div className="receipt-meta">
            <p className="receipt-meta-number">
              <span>Receipt number</span>
              <strong>{sale.receiptNumber}</strong>
            </p>
            <p>
              <span>Date and time</span>
              <strong>{saleDate}</strong>
            </p>
            <p>
              <span>Customer</span>
              <strong>{sale.customerName || "Walk-in customer"}</strong>
            </p>
            <p>
              <span>Payment method</span>
              <strong>{formatPaymentMethod(sale.paymentMethod)}</strong>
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

          <section className="receipt-items" aria-label="Purchased items">
            <div className="receipt-items-heading">
              <span>Item</span>
              <span>Amount</span>
            </div>

            {sale.items.map((item) => (
              <div className="receipt-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.type === "service" ? "Service · " : ""}
                    {item.quantity} × {formatCurrency(item.unitPrice, businessSettings.currencySymbol)}
                  </small>
                  {item.type === "service" && item.description && (
                    <small className="receipt-item-description">
                      {item.description}
                    </small>
                  )}
                </div>
                <strong>{formatCurrency(item.lineTotal, businessSettings.currencySymbol)}</strong>
              </div>
            ))}

            <div className="receipt-item-count">
              <span>Items purchased</span>
              <strong>
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </strong>
            </div>
          </section>

          <div className="receipt-total">
            <span>Total paid</span>
            <strong>{formatCurrency(sale.total, businessSettings.currencySymbol)}</strong>
          </div>

          <footer className="receipt-footer">
            <span className="receipt-paid-badge">
              <Check size={14} strokeWidth={3} aria-hidden="true" />
              PAID
            </span>
            <p>We appreciate your business.</p>
          </footer>
        </article>
      </section>
    </div>
  );
}

export default SalesReceipt;
