import ReportLowStock from "./report-low-stock";
import ReportOverviewAccordion from "./report-overview-accordion";
import ReportPaymentMethods from "./report-payment-methods";
import ReportSalesTrend from "./report-sales-trend";
import ReportTopProducts from "./report-top-products";
import ReportTopSellingTime from "./report-top-selling-time";

function ReportsOverview({
  activeSection,
  report,
  lowStockProducts,
  lowStockThreshold,
  chartMetric,
  onChartMetricChange,
  grouping,
  currencySymbol = "KSh",
}) {
  const isOverview = activeSection === "reports-overview";

  if (!isOverview) {
    return (
      <div className="reports-content-grid reports-support-grid reports-support-grid-focused">
        {activeSection === "reports-top-products" && (
          <ReportTopProducts products={report.products} currencySymbol={currencySymbol} />
        )}
        {activeSection === "reports-sales-times" && (
          <ReportTopSellingTime periods={report.salesByHour} currencySymbol={currencySymbol} />
        )}
        {activeSection === "reports-low-stock" && (
          <ReportLowStock
            products={lowStockProducts}
            threshold={lowStockThreshold}
          />
        )}
      </div>
    );
  }

  return (
    <>
      <ReportSalesTrend
        buckets={report.buckets}
        metric={chartMetric}
        onMetricChange={onChartMetricChange}
        grouping={grouping}
        currencySymbol={currencySymbol}
      />

      <div className="reports-content-grid reports-support-grid reports-overview-details">
        <ReportOverviewAccordion
          title="Payment methods"
          description="How customers paid in this period."
          meta={report.payments.length + " methods"}
        >
          <ReportPaymentMethods
            payments={report.payments}
            totalSales={report.salesTotal}
            currencySymbol={currencySymbol}
          />
        </ReportOverviewAccordion>

        <ReportOverviewAccordion
          title="Top-selling products"
          description="Products ranked by units sold."
          meta={report.products.length + " products"}
        >
          <ReportTopProducts products={report.products} currencySymbol={currencySymbol} />
        </ReportOverviewAccordion>

        <ReportOverviewAccordion
          title="Busiest sales times"
          description="Sales ranked by revenue per hour."
          meta={report.salesByHour[0]?.label || "No sales yet"}
        >
          <ReportTopSellingTime periods={report.salesByHour} currencySymbol={currencySymbol} />
        </ReportOverviewAccordion>

        <ReportOverviewAccordion
          title="Low-stock products"
          description="Current stock at 5 units or fewer."
          meta={lowStockProducts.length + " need attention"}
        >
          <ReportLowStock
            products={lowStockProducts}
            threshold={lowStockThreshold}
          />
        </ReportOverviewAccordion>
      </div>
    </>
  );
}

export default ReportsOverview;
