import { useState } from "react";
import InventoryPagination from "../inventory/inventory-pagination";

export default function CloseoutPages({ rows, itemLabel, children }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  return (
    <div className="shift-paged-table">
      {children(rows.slice((currentPage - 1) * pageSize, currentPage * pageSize))}
      <InventoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={pageSize}
        totalProducts={rows.length}
        itemLabel={itemLabel}
        onPageChange={setPage}
        onItemsPerPageChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}
