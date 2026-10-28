import { formatReportCurrency } from "./report-data";

function ReportTopProducts({ products, currencySymbol = "KSh" }) {
  return (
    <section className="dashboard-panel reports-products-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Top-selling products</h2>
          <p>Products ranked by quantity sold in this period.</p>
        </div>
      </div>

      <div className="reports-products-table-wrap">
        <table className="reports-products-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Units sold</th>
              <th scope="col">Sales</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="3">No product sales in this period.</td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.name}>
                  <td>{product.name}</td>
                  <td>{product.quantity}</td>
                  <td>{formatReportCurrency(product.sales, currencySymbol)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportTopProducts;
