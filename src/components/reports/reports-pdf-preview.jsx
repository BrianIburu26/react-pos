import { FileText } from "lucide-react";
import ReportBreakdownTable from "./report-breakdown-table";
import ReportLowStock from "./report-low-stock";
import ReportTopProducts from "./report-top-products";
import ReportTopSellingTime from "./report-top-selling-time";

function ReportsPdfPreview({
  businessName,
  rangeDescription,
  grouping,
  currencySymbol = "KSh",
  report,
  lowStockProducts,
  lowStockThreshold,
}) {
  return (
    <section className="reports-pdf-preview">
      <div className="reports-pdf-sheet">
        <header className="reports-pdf-heading">
          <span className="reports-pdf-mark">
            <FileText size={20} aria-hidden="true" />
          </span>
          <div>
            <p>{businessName || "COUNTER POS"}</p>
            <h2>Business report</h2>
            <small>{rangeDescription} · Grouped by {grouping}</small>
          </div>
        </header>

        <ReportBreakdownTable
          buckets={report.buckets}
          title="Period details"
          currencySymbol={currencySymbol}
        />

        <div className="reports-pdf-insights-grid">
          <ReportTopProducts products={report.products} currencySymbol={currencySymbol} />
          <ReportTopSellingTime periods={report.salesByHour} currencySymbol={currencySymbol} />
          <ReportLowStock
            products={lowStockProducts}
            threshold={lowStockThreshold}
          />
        </div>

        <p className="reports-pdf-footnote">
          All figures are based on completed sales and recorded expenses.
        </p>
      </div>
    </section>
  );
}

export default ReportsPdfPreview;
