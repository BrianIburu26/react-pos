function Inventory() {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Products &amp; stock</h2>
          <p>Manage your products, prices and stock levels.</p>
        </div>
      </div>

      <div className="dashboard-empty-state">
        <strong>No products yet</strong>
        <p>Your real product list will appear here when we add it.</p>
      </div>
    </section>
  );
}
export default Inventory;
