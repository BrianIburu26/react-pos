import InventoryRow from "./inventory-components/inventory-row";
import InventoryTableHeader from "./inventory-components/inventory-table-header";

function InventoryTable({
  products,
  onRequestEdit,
  onRequestDelete,
  emptyMessage = "No products yet. Add your first product.",
}) {
  return (
    <div className="inventory-table-wrap">
      <table className="inventory-table">
        <InventoryTableHeader />
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="7">{emptyMessage}</td>
            </tr>
          ) : (
            products.map((product) => (
              <InventoryRow
                key={product.id}
                product={product}
                onRequestEdit={onRequestEdit}
                onRequestDelete={onRequestDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryTable;
