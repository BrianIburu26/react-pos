import { useId } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function InventoryPagination({
  currentPage,
  totalPages,
  itemsPerPage,
  totalProducts,
  itemLabel = "products",
  onPageChange,
  onItemsPerPageChange,
}) {
  const pageSizeId = useId();
  const firstItem =
    totalProducts === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const lastItem = Math.min(currentPage * itemsPerPage, totalProducts);

  return (
    <div className="inventory-pagination">
      <div className="pagination-rows">
        <label htmlFor={pageSizeId}>Rows</label>

        <select
          id={pageSizeId}
          value={itemsPerPage}
          onChange={(event) => onItemsPerPageChange(Number(event.target.value))}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>

      <p className="pagination-summary">
        Showing{" "}
        <strong>
          {firstItem}–{lastItem}
        </strong>{" "}
        of <strong>{totalProducts}</strong> {itemLabel}
      </p>

      <div className="pagination-controls">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        <span>
          Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default InventoryPagination;
