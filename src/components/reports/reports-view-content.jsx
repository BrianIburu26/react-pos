import ReportBreakdownTable from "./report-breakdown-table";
import ReportsOverview from "./reports-overview";
import ReportsPdfPreview from "./reports-pdf-preview";

function ReportsViewContent({
  view,
  activeSection,
  report,
  lowStockProducts,
  lowStockThreshold,
  chartMetric,
  onChartMetricChange,
  grouping,
  currencySymbol,
  businessName,
  rangeDescription,
}) {
  return (
    <div
      id="reports-view-panel"
      role="tabpanel"
      aria-labelledby={"reports-tab-" + view}
    >
      {view === "graph" && (
        <ReportsOverview
          activeSection={activeSection}
          report={report}
          lowStockProducts={lowStockProducts}
          lowStockThreshold={lowStockThreshold}
          chartMetric={chartMetric}
          onChartMetricChange={onChartMetricChange}
          grouping={grouping}
          currencySymbol={currencySymbol}
        />
      )}

      {view === "excel" && (
        <ReportBreakdownTable
          buckets={report.buckets}
          title="Excel data preview"
          currencySymbol={currencySymbol}
        />
      )}

      {view === "pdf" && (
        <ReportsPdfPreview
          businessName={businessName}
          rangeDescription={rangeDescription}
          grouping={grouping}
          currencySymbol={currencySymbol}
          report={report}
          lowStockProducts={lowStockProducts}
          lowStockThreshold={lowStockThreshold}
        />
      )}
    </div>
  );
}

export default ReportsViewContent;
