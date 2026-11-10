import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, History, Search } from "lucide-react";
import requestWorkspaceApi from "../../api/workspace.js";
import "./stock-movements.css";

const labels = {
  opening: "Opening stock",
  adjustment: "Stock adjustment",
  sale: "Product sale",
  service_sale: "Service checkout",
  return: "Return to stock",
  void: "Void restock",
  removed: "Product removed",
};

const dateTime = new Intl.DateTimeFormat("en-KE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Nairobi",
});

function StockMovements() {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [before, setBefore] = useState(null);
  const [result, setResult] = useState(null);
  const query = new URLSearchParams({ search: search.trim(), kind });
  if (before) query.set("before", before);
  const path = "/stock-movements?" + query;
  const current = result?.path === path ? result : null;

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      requestWorkspaceApi(path).then((data) => {
        if (active) setResult({ path, ...data });
      }).catch((error) => {
        if (active) setResult({ path, error: error.message });
      });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [path]);

  return (
    <section className="dashboard-panel stock-movements">
      <header>
        <span className="stock-history-icon"><History size={22} aria-hidden="true" /></span>
        <div><h2>Stock movement history</h2><p>See what changed, who made the change, and which receipt it came from.</p></div>
      </header>
      <div className="stock-history-filters">
        <label><span><Search size={15} aria-hidden="true" /> Product or receipt</span>
          <input value={search} maxLength={100} placeholder="Search movements" onChange={(event) => {
            setSearch(event.target.value);
            setBefore(null);
          }} />
        </label>
        <label>Movement type
          <select value={kind} onChange={(event) => {
            setKind(event.target.value);
            setBefore(null);
          }}>
            <option value="">All movements</option>
            {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      {!current && <p role="status">Loading stock movements…</p>}
      {current?.error && <p role="alert">{current.error}</p>}
      {current?.movements?.length === 0 && <p>No movements found. Stock changes appear here after tracking is enabled.</p>}
      {current?.movements?.length > 0 && (
        <div className="sales-history-table-wrap">
          <table className="sales-history-table">
            <thead><tr>
              <th scope="col">Product</th><th scope="col">Movement</th><th scope="col">Change</th>
              <th scope="col">Stock</th><th scope="col">Changed by</th><th scope="col">Date</th>
            </tr></thead>
            <tbody>
              {current.movements.map((entry) => {
                const change = Number(entry.quantity_after) - Number(entry.quantity_before);
                const Direction = change > 0 ? ArrowUpRight : ArrowDownRight;
                return (
                  <tr key={entry.id}>
                    <td><strong>{entry.product_name}</strong></td>
                    <td>{labels[entry.kind]}{entry.reference && <small>Receipt {entry.reference}</small>}</td>
                    <td><span className="stock-movement-delta" data-increase={change > 0}><Direction size={15} aria-hidden="true" />{change > 0 ? "+" : ""}{change}</span></td>
                    <td>{entry.quantity_before} → {entry.quantity_after}</td>
                    <td>{entry.actor_label || entry.actor_id || "System"}</td>
                    <td><time dateTime={entry.created_at}>{dateTime.format(new Date(entry.created_at))}</time></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="stock-history-pagination">
        {before && <button type="button" className="sales-history-view-button" onClick={() => setBefore(null)}>Latest movements</button>}
        {current?.nextBefore && <button type="button" className="sales-history-view-button" onClick={() => setBefore(current.nextBefore)}>Older movements</button>}
      </div>
    </section>
  );
}

export default StockMovements;

