import { Link } from "react-router-dom";

function SalesHistoryEmptyState({ searchTerm }) {
  return (
    <div className="sales-history-empty">
      <span aria-hidden="true">▤</span>
      <h3>{searchTerm ? "No matching sales" : "No sales recorded yet"}</h3>
      <p>
        {searchTerm
          ? "Try another receipt number, customer name or product."
          : "Completed checkouts will appear here."}
      </p>
      {!searchTerm && (
        <Link className="sales-history-checkout-link" to="/sales">
          Go to checkout
        </Link>
      )}
    </div>
  );
}

export default SalesHistoryEmptyState;
