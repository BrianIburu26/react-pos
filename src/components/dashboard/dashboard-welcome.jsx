function DashboardWelcome(prop) {
  return (
    <div>
      <header className="dashboard-topbar">
        <span>Counter POS</span>
        <span className="dashboard-topbar-account">{prop.username} </span>
      </header>

      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">YOUR BUSINESS AT A GLANCE</p>
          <h1>Hello {prop.username}👋</h1>
          <p>Sales, stock and customers in one place.</p>
        </div>

        <div className="dashboard-date">
          <span>Date range</span>
          <strong>Today</strong>
        </div>
      </section>
    </div>
  );
}
export default DashboardWelcome;
