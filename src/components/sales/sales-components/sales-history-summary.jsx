function SalesHistorySummary({ saleCount, totalSales }) {
  return (
    <div className="sales-history-summary">
      <span>{saleCount} completed sales</span>
      <strong>
        KSh{" "}
        {totalSales.toLocaleString("en-KE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </strong>
    </div>
  );
}

export default SalesHistorySummary;
