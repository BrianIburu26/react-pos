import { PackageCheck, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatCurrency } from "../../../format-currency.js";

function SaleReturnDialog({ sale, voidSale, currencySymbol, onSave, onClose }) {
  const dialog = useRef(null);
  const [selections, setSelections] = useState({});
  const [reason, setReason] = useState("");
  const [method, setMethod] = useState(["cash", "mpesa", "card"].includes(sale.paymentMethod) ? sale.paymentMethod : "cash");
  const [attempt, setAttempt] = useState(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { dialog.current.showModal(); }, []);

  const refunded = sale.refunds ?? [];
  const available = sale.items.map((item) => ({
    ...item,
    remaining: item.quantity - refunded.flatMap((refund) => refund.items)
      .filter((line) => line.lineId === item.id).reduce((sum, line) => sum + Number(line.quantity), 0),
  })).filter((item) => item.remaining > 0);

  function select(id, patch) {
    setSelections((current) => ({ ...current, [id]: { ...current[id], ...patch } }));
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const lines = available.map((item) => ({
      lineId: item.id,
      quantity: voidSale ? item.remaining : Number(selections[item.id]?.quantity ?? 0),
      restock: Boolean(selections[item.id]?.restock),
    })).filter((line) => line.quantity > 0);
    if (!attempt && (!lines.length || !reason.trim())) {
      setMessage("Select at least one item and enter a reason.");
      return;
    }
    const payload = attempt ?? { requestId: crypto.randomUUID(), lines, method, reason: reason.trim(), voidSale };
    setAttempt(payload);
    setPending(true);
    try {
      const result = await onSave(sale.id, payload);
      if (result) onClose();
      else setMessage("The return could not be confirmed. Retry to check the same request.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog ref={dialog} className="invoice-payment-dialog sale-return-dialog" aria-labelledby="sale-return-title" onCancel={(event) => {
      event.preventDefault();
      if (!pending) onClose();
    }}>
      <header className="sale-return-heading">
        <span className="sale-return-icon"><RotateCcw size={21} aria-hidden="true" /></span>
        <div><p>RECEIPT {sale.receiptNumber}</p><h3 id="sale-return-title">{voidSale ? "Void sale" : "Return items"}</h3></div>
        <button type="button" className="sales-history-view-button" disabled={pending} onClick={onClose} aria-label="Close return"><X size={17} aria-hidden="true" /></button>
      </header>
      <form className="service-follow-up" onSubmit={submit}>
        <fieldset disabled={Boolean(attempt)}>
          {available.map((item) => (
            <div className="sale-return-line" key={item.id}>
              <div><strong>{item.name}</strong><small>{item.remaining} available · {formatCurrency(item.unitPrice, currencySymbol)} each</small></div>
              {!voidSale && <label>Quantity to return
                <input type="number" min="0" max={item.remaining} step={item.type === "product" ? 1 : "any"} value={selections[item.id]?.quantity ?? ""} onChange={(event) => select(item.id, { quantity: event.target.value })} />
              </label>}
              {item.productId && (voidSale || Number(selections[item.id]?.quantity) > 0) && (
                <label className="service-follow-up-complete sale-restock-choice">
                  <input type="checkbox" checked={Boolean(selections[item.id]?.restock)} onChange={(event) => select(item.id, { restock: event.target.checked })} />
                  <PackageCheck size={16} aria-hidden="true" /> Return to stock
                </label>
              )}
            </div>
          ))}
          <label>Refund method
            <select value={method} onChange={(event) => setMethod(event.target.value)}>
              <option value="cash">Cash</option><option value="mpesa">M-Pesa</option><option value="card">Card</option>
            </select>
          </label>
          <label>Reason <textarea required maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
        </fieldset>
        <p className="sale-return-note">Records the refund against the original receipt. Pay the customer through the selected method.</p>
        <button type="submit" className="sales-history-view-button sale-return-submit" disabled={pending}>
          {pending ? "Saving…" : attempt ? "Retry" : voidSale ? "Confirm void" : "Record refund"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </dialog>
  );
}

export default SaleReturnDialog;

