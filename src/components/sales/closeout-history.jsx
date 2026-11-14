import CloseoutPages from "./closeout-pages";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import requestWorkspaceApi from "../../api/workspace.js";
import usePosData from "../../contexts/use-pos-data";
import { formatCurrency } from "../../format-currency.js";
import "./shift-closeout.css";

const businessDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi" });

function CloseoutHistory() {
  const { businessSettings } = usePosData();
  const [to, setTo] = useState(() => businessDate.format(new Date()));
  const [from, setFrom] = useState(() => to.slice(0, 8) + "01");
  const [reviewStatus, setReviewStatus] = useState("");
  const [review, setReview] = useState(false);
  const [result, setResult] = useState(null);
  const valid = from && to && from <= to;
  const query = new URLSearchParams({ from, to, review }).toString();

  useEffect(() => {
    if (!valid) return;
    let active = true;
    requestWorkspaceApi("/shift-closeout/history?" + query).then(
      ({ closeouts }) => { if (active) setResult({ query, closeouts }); },
      (error) => { if (active) setResult({ query, error: error.message }); },
    );
    return () => { active = false; };
  }, [query, valid]);

  const current = result?.query === query ? result : null;
  const rows = current?.closeouts?.filter((row) => !reviewStatus || row.reviewStatus === reviewStatus);
  const money = (value) => formatCurrency(Number(value) / 100, businessSettings.currencySymbol);

  return (
    <section className="dashboard-panel shift-closeout">
      <header className="shift-closeout-heading">
        <div><h2>Closeout History</h2><p>Review saved cash and M-Pesa closeouts.</p></div>
      </header>
      <div className="shift-closeout-range">
        <label>From <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label>To <input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
      </div>
      <label className="closeout-review-filter">
        <input type="checkbox" checked={review} onChange={(event) => setReview(event.target.checked)} /> Cash or M-Pesa differences only
      </label>
      <label>Verification status
        <select className="closeout-status-filter" value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option>Awaiting verification</option>
          <option>Verified</option>
          <option>Owner closeout</option>
        </select>
      </label>
      {!valid && <p role="alert">Choose a start date on or before the end date.</p>}
      {valid && !current && <p role="status">Loading closeouts…</p>}
      {valid && current?.error && <p role="alert">{current.error}</p>}
      {valid && rows?.length === 0 && <p>No saved closeouts match these filters.</p>}
      {valid && rows?.length > 0 && (
        <CloseoutPages key={query + ":" + reviewStatus} rows={rows} itemLabel="closeouts">
          {(pageRows) => (
            <div className="sales-history-table-wrap">
              <table className="sales-history-table">
                <thead><tr>
                  <th scope="col">Business date</th><th scope="col">Closed by</th>
                  <th scope="col">Cash difference</th><th scope="col">M-Pesa difference</th>
                  <th scope="col">Reconciliation</th><th scope="col">Verification</th><th scope="col">Statement</th>
                </tr></thead>
                <tbody>{pageRows.map((row) => {
                  const needsReview = Number(row.cashDifference) !== 0 || Number(row.mpesaDifference) !== 0;
                  return (
                    <tr key={row.businessDate}>
                      <td>{row.businessDate}</td><td>{row.closedBy}</td>
                      <td>{money(row.cashDifference)}</td><td>{money(row.mpesaDifference)}</td>
                      <td><span className="shift-state" data-state={needsReview ? "Awaiting count" : "Closed"}>
                        {needsReview ? "Difference recorded" : "Matched"}
                      </span></td>
                      <td><span className="shift-state" data-state={row.reviewStatus}>{row.reviewStatus}</span></td>
                      <td><Link className="sales-history-view-button" to={"/sales/closeout/reconciliation?day=" + row.businessDate}>Open closeout</Link></td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          )}
        </CloseoutPages>
      )}
    </section>
  );
}

export default CloseoutHistory;

