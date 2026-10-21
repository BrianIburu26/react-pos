function InventoryTable({
  products,
  onRequestEdit,
  onRequestDelete,
  emptyMessage = "No products yet. Add your first product.",
}) {
  return (
    <div className="inventory-table-wrap">
      <table className="inventory-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>SKU</th>
            <th>Buying price</th>
            <th>Selling price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="7">{emptyMessage}</td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>{product.sku}</td>
                <td>KSh {Number(product.buyPrice).toFixed(2)}</td>
                <td>KSh {Number(product.sellPrice).toFixed(2)}</td>
                <td>{product.stock}</td>
                <td>
                  <div className="inventory-row-actions">
                    <button
                      type="button"
                      className="product-edit-button"
                      onClick={() => onRequestEdit(product)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="product-delete-button"
                      onClick={() => onRequestDelete(product)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryTable;
