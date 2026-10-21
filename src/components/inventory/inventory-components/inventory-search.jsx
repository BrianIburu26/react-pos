import { Search } from "lucide-react";

function InventorySearch({ searchTerm, onSearchChange }) {
  return (
    <div className="inventory-search">
      <Search size={18} aria-hidden="true" />

      <input
        type="search"
        aria-label="Search products"
        placeholder="Search by name, category or SKU"
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </div>
  );
}

export default InventorySearch;
