import InventorySearch from "./inventory-search";

function InventoryHeader({ onAddProduct, searchTerm, onSearchChange, exchangeTools }) {
  return (
    <div className="dashboard-panel-heading inventory-header">
      <div>
        <h2>Products &amp; stock</h2>
        <p>Manage products, prices and stock levels.</p>
      </div>

      <InventorySearch
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
      />

      <div className="inventory-header-actions">
        {exchangeTools}
        <button
          className="inventory-add-button"
          type="button"
          onClick={onAddProduct}
        >
          Add product
        </button>
      </div>
    </div>
  );
}

export default InventoryHeader;
