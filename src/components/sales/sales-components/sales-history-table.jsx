import { useId, useRef, useState } from "react";
import { Banknote, CalendarDays, Eye, ReceiptText, Trash2 } from "lucide-react";
import { formatPaymentMethod, formatSaleDate } from "./sales-history-formatters";
import { formatCurrency } from "../../../format-currency.js";

function ServiceFollowUp({ sale, currencySymbol, onUpdateService }) {
  const dialog = useRef(null);
  const titleId = useId();
  const [payment, setPayment] = useState("");
  const [method, setMethod] = useState("cash");
  const [complete, setComplete] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const checkout = sale.serviceCheckout;
  const ongoing = (checkout?.status ?? checkout?.request.status) === "ongoing";
  const balance = Math.max(0, sale.total - sale.amountPaid);
  const change = method === "cash" ? Math.max(0, Number(payment) - balance) : 0;

  async function submit(event) {
    event.preventDefault();
    const update = attempt ?? {
      requestId: crypto.randomUUID(),
      payment: Number(payment),
      method: Number(payment) > 0 ? method : null,
      complete,
    };
    setAttempt(update);
    setPending(true);
    setMessage("");
    try {
      const result = await onUpdateService(sale.id, update);
      if (!result) {
        setMessage("Update could not be confirmed. Retry to check the same update.");
        return;
      }
      setAttempt(null);
      setPayment("");
      setComplete(false);
      const recorded = (result.serviceCheckout?.updates ?? result.invoicePayments ?? []).find((entry) => entry.id === update.requestId);
      setMessage(recorded?.change > 0
        ? "Payment saved. Change due " + formatCurrency(recorded.change, currencySymbol)
        : "Service updated.");
    } finally {
      setPending(false);
    }
  }

  const canUpdate = ongoing || balance > 0 || Boolean(attempt);

  return (
    <>
      {canUpdate && (
        <button className="sales-history-view-button invoice-payment-launch" type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
          <Banknote size={16} aria-hidden="true" /> {balance > 0 ? "Record payment" : "Update job"}
        </button>
      )}
      <dialog ref={dialog} className="invoice-payment-dialog" aria-labelledby={titleId}>
        <header className="sales-cart-heading">
          <div>
            <p>INVOICE {sale.receiptNumber}</p>
            <h3 id={titleId}>{balance > 0 ? "Record payment" : "Invoice update"}</h3>
          </div>
          <button className="sales-history-view-button" type="button" onClick={() => dialog.current.close()}>Close</button>
        </header>
        <form className="service-follow-up" onSubmit={submit}>
      <fieldset disabled={Boolean(attempt)}>
        {balance > 0 && (
          <>
            <label>{method === "cash" ? "Cash received" : "Payment amount"}
              <input type="number" min="0" max={method === "cash" ? undefined : balance} step="0.01" value={payment} onChange={(event) => setPayment(event.target.value)} />
            </label>
            {(
              <label>Payment method
                <select value={method} onChange={(event) => setMethod(event.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="mpesa">M-Pesa</option>
                  <option value="card">Card</option>
                </select>
              </label>
            )}
            <small>Current balance {formatCurrency(balance, currencySymbol)}</small>
            {change > 0 && (
              <div className="sales-cash-change" role="status">
                <span><Banknote size={17} aria-hidden="true" /> Change due</span>
                <strong>{formatCurrency(change, currencySymbol)}</strong>
              </div>
            )}
          </>
        )}
        {ongoing && (
          <label className="service-follow-up-complete">
            <input type="checkbox" checked={complete} onChange={(event) => setComplete(event.target.checked)} />
            Mark job complete
          </label>
        )}
      </fieldset>
      <button className="sales-history-view-button" type="submit" disabled={pending || (!attempt && !complete && Number(payment) <= 0)}>
        {pending ? "Saving…" : attempt ? "Retry update" : Number(payment) > 0 ? "Save payment" : "Save update"}
      </button>
      {attempt && !pending && (
        <button type="button" onClick={() => {
          setAttempt(null);
          setPayment("");
          setComplete(false);
          setMessage("Check the saved balance before entering another payment.");
        }}>Clear attempt</button>
      )}
      {message && <p role="status">{message}</p>}
        </form>
      </dialog>
    </>
  );
}


function ServiceCostHistory({ sale, currencySymbol }) {
  const { serviceCheckout: checkout, items } = sale;
  const status = checkout.status ?? checkout.request.status;
  const money = (value) => formatCurrency(value, currencySymbol);
  return (
    <details>
      <summary>{status === "ongoing" ? "Ongoing service" : "Completed service"} · {money(checkout.balance)} due</summary>
      <ul>
        {(checkout.request.costs ?? []).map((entry, index) => (
          <li key={index}>{entry.kind} · {entry.description} · {entry.quantity} × {money(entry.unitCost)}</li>
        ))}
        {items.filter((item) => item.type === "product").map((item) => (
          <li key={item.id}>Inventory · {item.name} · {item.quantity} × {money(item.costPrice)}</li>
        ))}
      </ul>
      <p>Total cost {money(checkout.totalCost)} · Gross profit {money(checkout.grossProfit)}</p>
      <p>Margin {checkout.margin === null ? "—" : checkout.margin + "%"} · Balance {money(checkout.balance)}</p>
      {Number(sale.changeDue) > 0 && <p>Cash change {money(sale.changeDue)}</p>}

    </details>
  );
}


function InvoicePayments({ sale, currencySymbol, onViewReceipt, onUpdateService }) {
  const payments = sale.serviceCheckout?.updates ?? sale.invoicePayments ?? [];
  const money = (amount) => formatCurrency(amount, currencySymbol);
  const initialPaid = Math.min(sale.amountPaid, sale.total) -
    payments.reduce((sum, payment) => sum + Number(payment.amount) - Number(payment.change ?? 0), 0);
  return (
    <>
    <details className="invoice-payment-timeline">
      <summary><ReceiptText size={16} aria-hidden="true" /> Payment timeline</summary>
      <p>Paid {money(Math.min(sale.amountPaid, sale.total))} of {money(sale.total)}</p>
      <div className="invoice-payment-event">
        <div><strong>At checkout</strong><small>{formatSaleDate(sale)} · {formatPaymentMethod(sale.paymentMethod)}</small></div>
        <strong>{money(initialPaid)}</strong>
      </div>
      {payments.filter((payment) => Number(payment.amount) > 0).map((payment) => (
        <div className="invoice-payment-event" key={payment.id}>
          <div>
            <strong>{money(payment.amount - (payment.change ?? 0))}</strong>
            <small>{new Date(payment.at).toLocaleDateString("en-KE")} · {formatPaymentMethod(payment.method)}
              {Number(payment.change) > 0 && " · Change " + money(payment.change)}
            </small>
          </div>
          <button className="sales-history-view-button" type="button" onClick={() => onViewReceipt({
            ...sale,
            serviceCheckout: null,
            installment: true,
            items: [],
            completedAt: payment.at,
            paymentMethod: payment.method,
            total: payment.amount - (payment.change ?? 0),
            amountPaid: payment.amount,
            changeDue: payment.change ?? 0,
            installmentBalance: payment.balance,
            paymentReference: payment.id,
          })}>Payment receipt</button>
        </div>
      ))}

    </details>
    <ServiceFollowUp sale={sale} currencySymbol={currencySymbol} onUpdateService={onUpdateService} />
    </>
  );
}

function InvoiceTerms({ sale, today, onSave }) {
  const [dueDate, setDueDate] = useState(sale.invoiceDueDate ?? "");
  const [notes, setNotes] = useState(sale.invoiceNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const saved = await onSave(sale.id, { dueDate, notes });
      setMessage(saved ? "Payment plan saved." : "Payment plan could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  const due = sale.invoiceDueDate;
  const open = sale.amountPaid < sale.total;
  const label = !due ? "Set due date & notes" : open && due < today
    ? "Overdue · " + due : open && due === today ? "Due today" : "Due " + due;

  return (
    <section className="invoice-terms" data-overdue={Boolean(due && open && due < today)}>
      <p className="invoice-terms-status"><CalendarDays size={14} aria-hidden="true" /> {label}</p>
      <form className="service-follow-up" onSubmit={submit}>
        <fieldset disabled={saving}>
          <label>Due date <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          <label>Payment plan notes
            <textarea maxLength={1000} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
        </fieldset>
        <button type="submit" className="sales-history-view-button" disabled={saving}>{saving ? "Saving…" : "Save payment plan"}</button>
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}


function InvoiceTabs({ sale, currencySymbol, today, onViewReceipt, onUpdateService, onUpdateTerms }) {
  const dialog = useRef(null);
  const titleId = useId();
  const [showTerms, setShowTerms] = useState(false);
  const balance = Math.max(0, sale.total - sale.amountPaid);

  const paidPercent = sale.total > 0 ? Math.round((1 - balance / sale.total) * 100) : 100;
  const dueStatus = balance <= 0 ? "Paid in full" : sale.invoiceDueDate && sale.invoiceDueDate < today ? "Overdue" : "Balance open";

  function viewPaymentReceipt(receipt) {
    dialog.current.close();
    onViewReceipt(receipt);
  }

  return (
    <>
      <button className="sales-history-view-button invoice-open-button" type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <Eye size={15} aria-hidden="true" /> Open invoice
      </button>
      <dialog className="invoice-workspace" ref={dialog} aria-labelledby={titleId}>
        <header className="invoice-workspace-header">
          <div className="invoice-workspace-identity">
            <span className="invoice-workspace-icon"><ReceiptText size={22} aria-hidden="true" /></span>
            <div><small>INVOICE {sale.receiptNumber}</small>
            <h2 id={titleId}>{sale.customerName}</h2></div>
          </div>
          <button className="sales-history-view-button" type="button" onClick={() => dialog.current.close()}>Close</button>
        </header>
        <dl className="invoice-workspace-totals">
          <div><dt>Invoice total</dt><dd>{formatCurrency(sale.total, currencySymbol)}</dd></div>
          <div><dt>Paid</dt><dd>{formatCurrency(Math.min(sale.amountPaid, sale.total), currencySymbol)}</dd></div>
          <div><dt>Balance due</dt><dd>{formatCurrency(balance, currencySymbol)}</dd></div>
        </dl>
        <div className="invoice-progress">
          <div><strong>{dueStatus}</strong><span>{paidPercent}% paid</span></div>
          <progress aria-label="Invoice paid" value={paidPercent} max={100} />
        </div>
        <div className="invoice-tab-switch" role="group" aria-label="Invoice tools">
          <button type="button" aria-pressed={!showTerms} onClick={() => setShowTerms(false)}>
            <Banknote size={17} aria-hidden="true" /> Payments
          </button>
          <button type="button" aria-pressed={showTerms} onClick={() => setShowTerms(true)}>
            <CalendarDays size={17} aria-hidden="true" /> Due date &amp; notes
          </button>
        </div>
        <div className="invoice-workspace-body" hidden={showTerms}>
          <InvoicePayments sale={sale} currencySymbol={currencySymbol} onViewReceipt={viewPaymentReceipt} onUpdateService={onUpdateService} />
        </div>
        <div className="invoice-workspace-body" hidden={!showTerms}>
          <InvoiceTerms sale={sale} today={today} onSave={onUpdateTerms} />
        </div>
      </dialog>
    </>
  );
}

function InvoiceList({ sales, currencySymbol, onViewReceipt, onUpdateService, onUpdateTerms, today }) {
  return (
    <ul className="invoice-ledger" aria-label="Customer invoices">
      {sales.map((sale) => {
        const balance = Math.max(0, sale.total - sale.amountPaid);
        const due = sale.invoiceDueDate;
        const status = balance <= 0 ? "paid" : due && due < today ? "overdue" : due === today ? "today" : "open";
        const label = { paid: "Paid", overdue: "Overdue", today: "Due today", open: "Open balance" }[status];
        return (
          <li className="invoice-ledger-row" key={sale.id}>
            <div className="invoice-ledger-identity">
              <span className="invoice-ledger-icon"><ReceiptText size={19} aria-hidden="true" /></span>
              <div>
                <strong>{sale.customerName || "Walk-in customer"}</strong>
                <small>{sale.receiptNumber} · {formatSaleDate(sale)}</small>
              </div>
            </div>
            <div className="invoice-ledger-status">
              <span data-status={status}>{label}</span>
              <small>{due ? "Due " + due : "No due date"}</small>
            </div>
            <dl className="invoice-ledger-money">
              <div><dt>Invoice total</dt><dd>{formatCurrency(sale.total, currencySymbol)}</dd></div>
              <div><dt>Balance due</dt><dd>{formatCurrency(balance, currencySymbol)}</dd></div>
            </dl>
            <div className="invoice-ledger-actions">
              <InvoiceTabs sale={sale} currencySymbol={currencySymbol} today={today}
                onViewReceipt={onViewReceipt} onUpdateService={onUpdateService} onUpdateTerms={onUpdateTerms} />
              <button className="sales-history-view-button" type="button" onClick={() => onViewReceipt(sale)}>Receipt</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}


function SalesHistoryTable({ sales, currencySymbol = "KSh", onViewReceipt, onReturn, onVoid, onUpdateService, onUpdateTerms, today }) {
  if (onUpdateTerms) {
    return <InvoiceList sales={sales} currencySymbol={currencySymbol} today={today}
      onViewReceipt={onViewReceipt} onUpdateService={onUpdateService} onUpdateTerms={onUpdateTerms} />;
  }

  return (
    <div className="sales-history-table-wrap">
      <table className="sales-history-table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Receipt</th>
            <th scope="col">Customer</th>
            <th scope="col">Items</th>
            <th scope="col">Payment</th>
            <th scope="col">Total</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr
              key={sale.receiptNumber + "-" + (sale.completedAt || sale.date)}
            >
              <td data-label="Date">{formatSaleDate(sale)}</td>
              <td>
                <strong>{sale.receiptNumber}</strong>
                {sale.refunds?.length > 0 && (
                  <details>
                    <summary>{sale.refunds.some((refund) => refund.request.void) ? "Voided" : "Returns"}</summary>
                    {sale.refunds.map((refund) => (
                      <div key={refund.id}>
                        <strong>{formatCurrency(refund.amount, currencySymbol)} · {formatPaymentMethod(refund.request.method)}</strong>
                        <p>{refund.request.reason}</p>
                        {refund.items.map((item) => <div key={item.lineId}>{item.quantity} × {item.name}{item.restocked ? " · Restocked" : ""}</div>)}
                      </div>
                    ))}
                  </details>
                )}
                {sale.serviceCheckout && (
                  <ServiceCostHistory sale={sale} currencySymbol={currencySymbol} />
                )}
                {(sale.serviceCheckout || sale.amountPaid < sale.total || sale.invoicePayments?.length > 0) && (
                  <InvoicePayments sale={sale} currencySymbol={currencySymbol} onViewReceipt={onViewReceipt} onUpdateService={onUpdateService} />
                )}
              </td>
              <td data-label="Customer">{sale.customerName || "Walk-in customer"}</td>
              <td data-label="Items">{sale.items.length}</td>
              <td>
                {formatPaymentMethod(sale.paymentMethod)}
                {!sale.serviceCheckout && Number(sale.changeDue) > 0 && (
                  <div>Change {formatCurrency(sale.changeDue, currencySymbol)}</div>
                )}
              </td>
              <td>
                <strong>
                  {formatCurrency(sale.total, currencySymbol)}
                </strong>
              </td>
              <td>
                <div className="sales-history-row-actions">
                  <button
                    className="sales-history-view-button"
                    type="button"
                    aria-label={"View receipt " + sale.receiptNumber}
                    onClick={() => onViewReceipt(sale)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    View
                  </button>
                  {onReturn && sale.amountPaid >= sale.total && !sale.refunds?.some((refund) => refund.request.void) &&
                    sale.items.some((item) => item.quantity > (sale.refunds ?? []).flatMap((refund) => refund.items)
                      .filter((line) => line.lineId === item.id).reduce((sum, line) => sum + Number(line.quantity), 0)) && (
                    <button className="sales-history-view-button" type="button" onClick={() => onReturn(sale)}>Return items</button>
                  )}
                  {onVoid && sale.amountPaid >= sale.total && !sale.refunds?.length && (
                    <button className="sales-history-delete-button" type="button" onClick={() => onVoid(sale)}>
                      <Trash2 size={15} aria-hidden="true" /> Void
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SalesHistoryTable;
