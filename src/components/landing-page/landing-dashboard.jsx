function LandingDashboardPreview() {
  return (
    <figure className="landing-dashboard-preview landing-dashboard-screenshot">
      <img
        src="/dashboard-preview.jpg"
        width="1360"
        height="820"
        fetchPriority="high"
        alt="Counter POS dashboard showing sample net sales, refunds, inventory, and profit"
      />
    </figure>
  );
}

export default LandingDashboardPreview;
