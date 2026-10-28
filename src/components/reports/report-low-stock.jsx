import { PackageSearch } from "lucide-react";

function ReportLowStock({ products, threshold = 5 }) {
  return (
    <section className="dashboard-panel reports-stock-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Low-stock products</h2>
          <p>Current stock at {threshold} units or fewer.</p>
        </div>
        <span className="reports-stock-count">{products.length} items</span>
      </div>

      <div className="reports-insight-table-wrap">
        <table className="reports-insight-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">SKU</th>
              <th scope="col">In stock</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="3">
                  <span className="reports-empty-inline">
                    <PackageSearch size={17} aria-hidden="true" />
                    No products are at the low-stock threshold.
                  </span>
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku || "—"}</td>
                  <td>
                    <span className={Number(product.stock) === 0 ? "reports-stock-level out" : "reports-stock-level"}>
                      {Number(product.stock || 0)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportLowStock;




