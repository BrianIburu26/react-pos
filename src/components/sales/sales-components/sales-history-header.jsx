import { Search } from "lucide-react";

function SalesHistoryHeader({ searchTerm, onSearchChange, exchangeTools, invoicesOnly = false }) {
  return (
    <div className="dashboard-panel-heading sales-history-heading">
      <div>
        <h2>{invoicesOnly ? "Customer invoices" : "Sales history"}</h2>
        {!invoicesOnly && <p>Review completed checkouts, payment methods and receipts.</p>}
      </div>
      <div className="sales-history-header-actions">
        <label className="sales-history-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label={invoicesOnly ? "Search invoices" : "Search sales history"}
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search receipt, customer or item"
          />
        </label>
        {exchangeTools}
      </div>
    </div>
  );
}

export default SalesHistoryHeader;
