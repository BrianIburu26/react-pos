import InventoryTable from "../inventory-table";
import InventoryPagination from "../inventory-pagination";

function InventoryList({
  products,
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
