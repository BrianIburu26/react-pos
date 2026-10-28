import { formatCurrency } from "../../../format-currency.js";

function SalesHistorySummary({ saleCount, totalSales, currencySymbol = "KSh" }) {
  return (
    <div className="sales-history-summary">
      <span>{saleCount} completed sales</span>
      <strong>{formatCurrency(totalSales, currencySymbol)}</strong>
    </div>
  );
}

export default SalesHistorySummary;
