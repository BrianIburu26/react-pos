function InventoryTable({ products, onRequestDelete }) {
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
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>{product.category}</td>
              <td>{product.sku}</td>
              <td>KSh {product.buyPrice.toLocaleString()}</td>
              <td>KSh {product.sellPrice.toLocaleString()}</td>
              <td>{product.stock}</td>
              <td>
                <button
                  className="product-delete-button"
                  type="button"
                  onClick={() => onRequestDelete(product)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default InventoryTable;
