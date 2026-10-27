function BusinessSetupShowcase() {
  return (
    <aside
      className="workspace-showcase"
      aria-label="Counter POS workspace preview"
    >
      <div className="workspace-showcase-copy">
        <p>START STRONG WITH COUNTER POS</p>
        <h2>Your next chapter starts here.</h2>
        <span>
          A workspace designed around how your business sells — products,
          services, or both.
        </span>
      </div>

      <div className="workspace-catalog-preview" aria-hidden="true">
        <aside>
          <strong>▣ Counter POS</strong>
          <span>Dashboard</span>
          <span className="selected">Catalog</span>
          <span>Sales</span>
          <span>Customers</span>
          <span>Reports</span>
          <span>Settings</span>
        </aside>
        <div className="workspace-catalog-main">
          <header>
            <strong>Catalog</strong>
            <small>Workspace</small>
          </header>
          <nav>
            <b>Products</b>
            <span>Services</span>
          </nav>
          <div className="workspace-catalog-stats">
            <article>
              <small>Active products</small>
              <b>128</b>
            </article>
            <article>
              <small>Stock value</small>
              <b>KSh 1.2M</b>
            </article>
            <article>
              <small>Low stock items</small>
              <b>12</b>
            </article>
            <article>
              <small>Active services</small>
              <b>18</b>
            </article>
          </div>
          <div className="workspace-catalog-table">
            <div>
              Item <span>Type</span>
              <span>Price (KSh)</span>
              <span>Status</span>
            </div>
            <div>
              Phone charger <span>Product</span>
              <span>1,800</span>
              <span>Active</span>
            </div>
            <div>
              Screen replacement <span>Service</span>
              <span>4,500</span>
              <span>Active</span>
            </div>
            <div>
              USB cable <span>Product</span>
              <span>650</span>
              <span>Active</span>
            </div>
            <div>
              Device cleaning <span>Service</span>
              <span>900</span>
              <span>Active</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default BusinessSetupShowcase;
