import CloseoutPages from "./closeout-pages";
import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Banknote, ClipboardCheck, Download, Smartphone } from "lucide-react";
import { formatCurrency } from "../../format-currency.js";
import usePosData from "../../contexts/use-pos-data";
import requestWorkspaceApi from "../../api/workspace.js";
import { summarizeCloseout } from "./shift-closeout-data.js";
import { downloadShiftStatementCsv, downloadShiftStatementPdf } from "./shift-statement.js";
import "./shift-closeout.css";

const shiftClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit",
});
const moneyInCents = (value) => Math.round(Number(value) * 100);

function ShiftCloseout({ view }) {
  const { workspaceBusiness } = usePosData();
  const [params] = useSearchParams();
  const requestedDay = params.get("day") ?? "";
  return <ShiftCloseoutForm key={workspaceBusiness?.id + ":" + requestedDay} requestedDay={requestedDay} canVerify={workspaceBusiness?.role === "owner"} workspaceId={workspaceBusiness?.id} view={view} />;
}

function ShiftCloseoutForm({ workspaceId, view, requestedDay, canVerify }) {
  const { businessSettings } = usePosData();
  const [now, setNow] = useState(Date.now);
  const today = shiftClock.format(now).slice(0, 10);
  const [day, setDay] = useState(() => /^\d{4}-\d{2}-\d{2}$/.test(requestedDay) && requestedDay <= today ? requestedDay : today);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const [opening, setOpening] = useState("0");
  const [counted, setCounted] = useState("");
  const [statement, setStatement] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState(null);
  const [review, setReview] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!workspaceId) return;
    let active = true;
    async function load() {
      try {
        const data = await requestWorkspaceApi("/shift-closeout?day=" + encodeURIComponent(day));
        if (active) setResult({ day, data });
      } catch (error) {
        if (active) setResult({ day, error: error.message });
      }
    }
    void load();
    const timer = day === today ? window.setInterval(load, 15000) : null;
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [day, today, workspaceId]);

  const current = result?.day === day ? result : null;
  const saved = current?.data?.saved;
  useEffect(() => {
    if (!canVerify || !saved) return;
    let active = true;
    requestWorkspaceApi("/shift-closeout/review").then(
      (data) => { if (active) setReview({ day, data }); },
      (error) => { if (active) setReview({ day, error: error.message }); },
    );
    return () => { active = false; };
  }, [canVerify, day, saved]);

  async function verifyCloseout() {
    setVerifying(true);
    setVerifyError("");
    try {
      const { verifiedAt } = await requestWorkspaceApi("/shift-closeout/review", { method: "POST", body: { day } });
      setReview({ day, data: { verified: { [day]: verifiedAt } } });
      window.dispatchEvent(new Event("closeout-verified"));
    } catch (error) {
      setVerifyError(error.message);
    } finally {
      setVerifying(false);
    }
  }

  const entries = current?.data?.activity?.entries ?? [];
  const openedAt = current?.data?.activity?.openedAt ?? null;
  const ended = day < today;
  const shiftStatus = saved ? "Closed" : !current?.data ? "Unavailable" : openedAt === null ? "No activity" : ended ? "Awaiting count" : "Open";
  const { cash, mpesa } = summarizeCloseout(entries);
  const expectedCash = moneyInCents(opening) + cash.sales + cash.installments - cash.change - cash.refunds;
  const expectedMpesa = mpesa.sales + mpesa.installments - mpesa.refunds;
  const cashDifference = counted === "" ? null : moneyInCents(counted) - expectedCash;
  const mpesaDifference = statement === "" ? null : moneyInCents(statement) - expectedMpesa;
  const needsNote = Boolean(cashDifference || mpesaDifference);
  const money = (cents) => formatCurrency(cents / 100, businessSettings.currencySymbol);

  async function exportStatement(format) {
    setExportError("");
    setExporting(true);
    const data = {
      entries, day, businessName: businessSettings.businessName,
      currency: businessSettings.currencySymbol ?? "KSh", limited: false,
    };
    try {
      if (format === "pdf") await downloadShiftStatementPdf(data);
      else downloadShiftStatementCsv(data);
    } catch {
      setExportError("The statement could not be exported. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (saving || saved || !ended || openedAt === null ||
      cashDifference === null || mpesaDifference === null || (needsNote && !note.trim())) return;
    setSaving(true);
    setMessage("");
    try {
      const data = await requestWorkspaceApi("/shift-closeout", {
        method: "POST",
        body: {
          day,
          counts: { opening: moneyInCents(opening), counted: moneyInCents(counted),
            statement: moneyInCents(statement), note: note.trim() },
        },
      });
      setResult({ day, data });
      setMessage("Closeout saved for this workspace.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="dashboard-panel shift-closeout">
      <header className="shift-closeout-heading">
        <span><ClipboardCheck size={23} aria-hidden="true" /></span>
        <div><h2>Shift Closeout</h2><p>Shared workspace drawer · East Africa Time</p></div>
      </header>
      <div className="shift-closeout-range">
        <label>Business date
          <input type="date" value={day} max={today} disabled={saving || verifying} required onChange={(event) => {
            const date = event.target.value;
            if (!date || date > today) return;
            setDay(date);
            setCounted("");
            setStatement("");
            setOpening("0");
            setNote("");
            setMessage("");
            setVerifyError("");
          }} />
        </label>
        <div className="shift-window-summary">
          <span className="shift-state" data-state={shiftStatus}>{shiftStatus}</span>
          <span>Opened <strong>{openedAt === null ? "After the first transaction" : shiftClock.format(new Date(openedAt)).slice(11)}</strong></span>
          <span>Cutoff <strong>Midnight EAT</strong></span>
        </div>
      </div>
      {!current && <p role="status">Loading shift activity…</p>}
      {current?.error && <p role="alert">{current.error}</p>}
      <section className="shift-live-transactions" hidden={view !== "transactions"} aria-labelledby="shift-live-heading">
        <header className="shift-statement-heading">
          <h3 id="shift-live-heading">Transactions in this shift</h3>
          <div className="shift-statement-actions">
            <button type="button" className="sales-history-view-button" disabled={exporting || !entries.length} onClick={() => exportStatement("csv")}>
              <Download size={15} aria-hidden="true" /> Export CSV
            </button>
            <button type="button" className="sales-history-view-button" disabled={exporting || !entries.length} onClick={() => exportStatement("pdf")}>
              <Download size={15} aria-hidden="true" /> Export PDF
            </button>
          </div>
        </header>
        {exportError && <p role="alert">{exportError}</p>}
        {current?.data && <TransactionTable key={day} entries={entries} money={money} />}
      </section>
      <div hidden={view !== "reconciliation"}>
        {current?.data && !saved && <form onSubmit={save}>
          <div className="shift-closeout-channels">
            <section className="shift-cash">
              <h3><Banknote size={19} aria-hidden="true" /> Cash drawer</h3>
              <label>Opening cash <input type="number" min="0" step="0.01" value={opening} onChange={(event) => setOpening(event.target.value)} required /></label>
              <dl>
                <div><dt>Cash received from sales</dt><dd>{money(cash.sales)}</dd></div>
                <div><dt>Cash received from installments</dt><dd>{money(cash.installments)}</dd></div>
                <div><dt>Change given</dt><dd>{money(cash.change)}</dd></div>
                <div><dt>Cash refunds and voids</dt><dd>{money(cash.refunds)}</dd></div>
                <div className="shift-expected"><dt>Expected in drawer</dt><dd>{money(expectedCash)}</dd></div>
              </dl>
              <label>Counted cash <input type="number" min="0" step="0.01" value={counted} onChange={(event) => setCounted(event.target.value)} required /></label>
              <Difference value={cashDifference} money={money} />
            </section>
            <section className="shift-mpesa">
              <h3><Smartphone size={19} aria-hidden="true" /> M-Pesa</h3>
              <dl>
                <div><dt>M-Pesa sales</dt><dd>{money(mpesa.sales)}</dd></div>
                <div><dt>M-Pesa installments</dt><dd>{money(mpesa.installments)}</dd></div>
                <div><dt>M-Pesa refunds and voids</dt><dd>{money(mpesa.refunds)}</dd></div>
                <div className="shift-expected"><dt>Expected net receipts</dt><dd>{money(expectedMpesa)}</dd></div>
              </dl>
              <label>Statement net receipts <input type="number" step="0.01" value={statement} onChange={(event) => setStatement(event.target.value)} required /></label>
              <Difference value={mpesaDifference} money={money} />
            </section>
          </div>
          <label>{needsNote ? "Explain the difference" : "Shift note (optional)"}
            <textarea value={note} onChange={(event) => setNote(event.target.value)} required={needsNote} maxLength={500} rows={2} />
          </label>
          <button className="sales-history-view-button shift-save" type="submit" disabled={saving || !ended || openedAt === null}>{saving ? "Saving…" : "Save closeout"}</button>
          {!ended && <p>Reconciliation can be saved after midnight EAT.</p>}
        </form>}
        {message && <p role="status">{message}</p>}

        {saved && <section className="shift-last-saved">
          <h3>Saved closeout</h3>
          {review?.day === day && review.data?.verified?.[day] && (
            <p>Verified by owner · {shiftClock.format(new Date(review.data.verified[day]))} EAT</p>
          )}
          {review?.day === day && review.data?.pending?.includes(day) && (
            <button className="sales-history-view-button shift-save" type="button" disabled={verifying} onClick={verifyCloseout}>
              {verifying ? "Verifying…" : "Verify closeout"}
            </button>
          )}
          {review?.day === day && review.error && <p role="alert">{review.error}</p>}
          {verifyError && <p role="alert">{verifyError}</p>}
          <p>{day} · East Africa Time</p>
          <p>Opening cash {money(saved.opening)} · Counted cash {money(saved.counted)} · M-Pesa statement {money(saved.statement)}</p>
          <p>Cash expected {money(saved.expectedCash)} · <Difference value={saved.cashDifference} money={money} /></p>
          <p>M-Pesa expected {money(saved.expectedMpesa)} · <Difference value={saved.mpesaDifference} money={money} /></p>
          {saved.note && <p>{saved.note}</p>}
          {saved.entries?.length > 0 && (
            <details className="shift-transactions">
              <summary>Saved transactions · {saved.entries.length}</summary>
              <TransactionTable entries={saved.entries} money={money} />
            </details>
          )}
        </section>}
      </div>
    </section>
  );
}

function TransactionTable({ entries, money }) {
  if (entries.length === 0) return <p>No cash or M-Pesa transactions in this shift.</p>;
  return (
    <CloseoutPages rows={entries} itemLabel="transactions">
      {(pageEntries) => (
        <div className="sales-history-table-wrap">
          <table className="sales-history-table">
            <thead><tr>
              <th scope="col">Receipt</th><th scope="col">Type</th><th scope="col">Method</th>
              <th scope="col">Handled by</th><th scope="col">Time (EAT)</th><th scope="col">M-Pesa code</th>
              <th scope="col">Net amount</th>
            </tr></thead>
            <tbody>{pageEntries.map((entry, index) => (
              <tr key={index}>
                <td>{entry.receipt}</td><td>{entry.kind}</td><td>{entry.channel === "cash" ? "Cash" : "M-Pesa"}</td>
                <td>{entry.actor ?? "Unrecorded"}</td><td>{shiftClock.format(new Date(entry.at))}</td>
                <td>{entry.reference || "—"}</td><td>{money(entry.received - entry.change)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </CloseoutPages>
  );
}

function Difference({ value, money }) {
  return (
    <span className="shift-difference" data-short={value < 0} aria-live="polite">
      {value === null ? "Enter an amount to compare" : value === 0 ? "Matched" :
        money(Math.abs(value)) + (value < 0 ? " short" : " over")}
    </span>
  );
}

export default ShiftCloseout;

