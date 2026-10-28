import { Search } from "lucide-react";

function SalesHistoryHeader({ searchTerm, onSearchChange }) {
  return (
    <div className="dashboard-panel-heading sales-history-heading">
      <div>
        <h2>Sales history</h2>
        <p>Review completed checkouts, payment methods and receipts.</p>
      </div>
      <label className="sales-history-search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search sales history"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search receipt, customer or item"
        />
      </label>
    </div>
  );
}

export default SalesHistoryHeader;
