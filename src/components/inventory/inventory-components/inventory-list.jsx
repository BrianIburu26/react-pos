import InventoryTable from "../inventory-table";
import InventoryPagination from "../inventory-pagination";

function InventoryList({
  products,
  currencySymbol,
  totalProducts,
  onRequestEdit,
  onRequestDelete,
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}) {
  return (
    <div className="inventory-list">
      <InventoryTable
        products={products}
        currencySymbol={currencySymbol}
        onRequestEdit={onRequestEdit}
        onRequestDelete={onRequestDelete}
      />

      <InventoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        totalProducts={totalProducts}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />
    </div>
  );
}
export default InventoryList;
