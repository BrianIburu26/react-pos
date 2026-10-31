import { Search } from "lucide-react";

function CustomerToolbar({ searchTerm, onSearchChange, onAddCustomer, exchangeTools }) {
  return (
    <div className="dashboard-panel-heading">
      <div>
        <h2>Customers</h2>
        <p>View and manage your customer contact details.</p>
      </div>

      <label className="customers-search">
        <Search size={18} aria-hidden="true" />
        <span className="visually-hidden">Search customers</span>
        <input
          type="search"
          placeholder="Search by name, phone or email"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="customer-heading-actions">
        {exchangeTools}
        <button
          className="inventory-add-button"
          type="button"
          onClick={onAddCustomer}
        >
          Add customer
        </button>
      </div>
    </div>
  );
}

export default CustomerToolbar;
