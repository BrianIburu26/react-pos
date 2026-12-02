import { useState } from "react";
import "./receipt-print.css";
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
import { isSunmiNativeApp, printSunmiText } from "../../../native/sunmi-printer.js";

function formatPaymentMethod(method) {
  return String(method || "cash")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function SalesReceipt({ sale, onClose }) {
  const { businessSettings } = usePosData();
  const [pdfError, setPdfError] = useState("");
  const [printError, setPrintError] = useState("");
  const [isPrinting, setIsPrinting] = useState(false);
  const saleDate = new Date(sale.completedAt).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const receiptWidth = businessSettings.receiptWidth || "80mm";
  const serviceCheckout = sale.serviceCheckout;
  const balance = Number(sale.installmentBalance ?? serviceCheckout?.balance ?? Math.max(0, sale.total - (sale.amountPaid ?? sale.total)));
  const change = Number(sale.changeDue ?? 0);
  const itemCount = sale.items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  async function handlePrint() {
    setPrintError("");
    if (!isSunmiNativeApp()) { window.print(); return; }
    setIsPrinting(true);
    const rows = [businessSettings.businessName || "Counter POS", "Receipt: " + sale.receiptNumber, saleDate, "Customer: " + (sale.customerName || "Walk-in customer"), "Payment: " + formatPaymentMethod(sale.paymentMethod), "--------------------------------"];
    if (!sale.installment) sale.items.forEach((item) => rows.push(item.name, item.quantity + " x " + formatCurrency(item.unitPrice, businessSettings.currencySymbol) + " = " + formatCurrency(item.lineTotal, businessSettings.currencySymbol)));
    rows.push("--------------------------------", "TOTAL: " + formatCurrency(sale.total, businessSettings.currencySymbol), balance > 0 ? "BALANCE: " + formatCurrency(balance, businessSettings.currencySymbol) : "PAID", "Thank you for shopping with us!");
    try { await printSunmiText(rows.join("\\n")); }
    catch (error) { setPrintError(error?.message || "Could not communicate with the SUNMI printer."); }
    finally { setIsPrinting(false); }
  }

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
              <strong>{sale.installment ? "Payment receipt" : serviceCheckout ? "Service checkout saved" : "Sale complete"}</strong>
              <span>Receipt {sale.receiptNumber}</span>
            </div>
          </div>

          <div className="receipt-actions">
            <button
              className="receipt-print-button"
              type="button"
              onClick={handlePrint} disabled={isPrinting}
            >
              <Printer size={16} aria-hidden="true" />
              {isPrinting ? "Printing…" : "Print"}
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

        {(pdfError || printError) && (
          <p className="receipt-pdf-error" role="alert">
            {printError || pdfError}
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
            <p className="receipt-eyebrow">{sale.installment ? "INSTALLMENT PAYMENT RECEIPT" : "OFFICIAL SALES RECEIPT"}</p>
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
            {!sale.installment && sale.mpesaCode && (
              <p><span>M-Pesa code</span><strong>{sale.mpesaCode}</strong></p>
            )}
            {!sale.installment && Number(sale.discount) > 0 && (
              <p><span>Discount</span><strong>{formatCurrency(sale.discount, businessSettings.currencySymbol)}</strong></p>
            )}
            {sale.installment && <p><span>Payment reference</span><strong>{sale.paymentReference}</strong></p>}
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

          {!sale.installment && <section className="receipt-items" aria-label="Purchased items">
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
          </section>}

          {(serviceCheckout || balance > 0 || sale.installment) && (
            <div className="receipt-meta">
              {serviceCheckout && <p><span>Service status</span><strong>{(serviceCheckout.status ?? serviceCheckout.request.status) === "ongoing" ? "Ongoing" : "Completed"}</strong></p>}
              <p><span>Amount paid</span><strong>{formatCurrency(sale.installment ? sale.total : sale.amountPaid, businessSettings.currencySymbol)}</strong></p>
              <p><span>Balance due</span><strong>{formatCurrency(balance, businessSettings.currencySymbol)}</strong></p>
              {change > 0 && (
                <p><span>Cash change</span><strong>{formatCurrency(change, businessSettings.currencySymbol)}</strong></p>
              )}
            </div>
          )}

          {!serviceCheckout && !sale.installment && change > 0 && (
            <div className="receipt-meta">
              <p><span>Cash received</span><strong>{formatCurrency(sale.amountPaid, businessSettings.currencySymbol)}</strong></p>
              <p><span>Cash change</span><strong>{formatCurrency(change, businessSettings.currencySymbol)}</strong></p>
            </div>
          )}

          <div className="receipt-total">
            <span>{sale.installment ? "Payment applied" : serviceCheckout || balance > 0 ? "Sale total" : "Total paid"}</span>
            <strong>{formatCurrency(sale.total, businessSettings.currencySymbol)}</strong>
          </div>

          <footer className="receipt-footer">
            <span className="receipt-paid-badge">
              {balance === 0 && <Check size={14} strokeWidth={3} aria-hidden="true" />}
              {balance > 0 ? "BALANCE DUE" : "PAID"}
            </span>
            <p>We appreciate your business.</p>
          </footer>
        </article>
      </section>
    </div>
  );
}

export default SalesReceipt;
