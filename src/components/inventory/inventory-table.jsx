import InventoryRow from "./inventory-components/inventory-row";
import InventoryTableHeader from "./inventory-components/inventory-table-header";

function InventoryTable({
  products = [],
  currencySymbol = "KSh",
  onRequestEdit,
  onRequestDelete,
  emptyMessage = "No products yet. Add your first product.",
}) {
  const hasProducts = products.length > 0;

  return (
    <div className="inventory-table-wrap">
      <table className="inventory-table" aria-label="Product inventory">
        <InventoryTableHeader />

        <tbody>
          {hasProducts ? (
            products.map((product) => (
              <InventoryRow
                key={product.id}
                product={product}
                currencySymbol={currencySymbol}
                onRequestEdit={onRequestEdit}
                onRequestDelete={onRequestDelete}
              />
            ))
          ) : (
            <tr>
              <td className="inventory-empty-cell" colSpan={8}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryTable;
