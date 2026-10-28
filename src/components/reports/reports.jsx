import { useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import useReportData from "./use-report-data";
import ReportSummary from "./report-summary";
import ReportsActions from "./reports-actions";
import ReportsFilters from "./reports-filters";
import ReportsHeading from "./reports-heading";
import ReportsViewContent from "./reports-view-content";
import { downloadReportPdf } from "./report-pdf";
import { downloadReportCsv } from "./report-csv";
import {
  formatReportCurrency,
  formatReportDate,
  getDateRangeForPeriod,
} from "./report-data";

const lowStockThreshold = 5;

function Reports({ activeSection = "reports-overview" }) {
  const {
    sales: allSales,
    expenses: allExpenses,
    products,
    businessSettings,
  } = usePosData();
  const [grouping, setGrouping] = useState("daily");
  const [period, setPeriod] = useState("today");
  const [dateRange, setDateRange] = useState(() =>
    getDateRangeForPeriod("today"),
  );
  const [viewState, setViewState] = useState({
    section: activeSection,
    view: "graph",
  });
  const view = viewState.section === activeSection ? viewState.view : "graph";
  const [chartMetric, setChartMetric] = useState("revenue");
  const [exportError, setExportError] = useState("");
const fromDate =
    dateRange.from <= dateRange.to ? dateRange.from : dateRange.to;
  const toDate =
    dateRange.from <= dateRange.to ? dateRange.to : dateRange.from;

  const { report, lowStockProducts } = useReportData({
    sales: allSales,
    expenses: allExpenses,
    products,
    fromDate,
    toDate,
    grouping,
  });

  const summaryCards = [
    {
      label: "Revenue",
      value: formatReportCurrency(report.salesTotal, businessSettings.currencySymbol),
      note: "Sales in this period",
      tone: "teal",
    },
    {
      label: "Net profit / loss",
      value: formatReportCurrency(report.netTotal, businessSettings.currencySymbol),
      note: "After product costs and expenses",
      tone: report.netTotal < 0 ? "loss" : "green",
    },
    {
      label: "Expenses",
      value: formatReportCurrency(report.expenseTotal, businessSettings.currencySymbol),
      note: report.expenses.length + " recorded expenses",
      tone: "gold",
    },
    {
      label: "Orders",
      value: report.orders,
      note: "Completed sales",
      tone: "blue",
    },
    {
      label: "Average sale",
      value: formatReportCurrency(report.averageSale, businessSettings.currencySymbol),
      note: "Revenue per order",
      tone: "teal",
    },
    {
      label: "Unpaid balances",
      value: formatReportCurrency(report.unpaidBalance, businessSettings.currencySymbol),
      note: "Completed sales are paid at checkout",
      tone: "purple",
    },
  ];

  function handlePeriodChange(value) {
    setPeriod(value);
    if (value !== "custom") {
      setDateRange(getDateRangeForPeriod(value));
    }
  }

  function handleDateChange(field, value) {
    if (!value) return;
    setPeriod("custom");
    setDateRange((current) => ({ ...current, [field]: value }));
  }

  function handleDownloadExcel() {
    setExportError("");
    downloadReportCsv({ report, lowStockProducts, fromDate, toDate });
  }

  async function handleDownloadPdf() {
    setExportError("");
    try {
      await downloadReportPdf({
        report,
        fromDate,
        toDate,
        grouping,
        chartMetric,
        businessName: businessSettings.businessName,
        currencySymbol: businessSettings.currencySymbol,
        lowStockProducts,
      });
    } catch {
      setExportError("The PDF could not be created. Please try again.");
    }
  }

  const rangeDescription =
    formatReportDate(fromDate) + " - " + formatReportDate(toDate);

  return (
    <section className="dashboard-panel reports-panel reports-dashboard">
      <ReportsHeading rangeDescription={rangeDescription} />

      <ReportsFilters
        grouping={grouping}
        currencySymbol={businessSettings.currencySymbol}
        onGroupingChange={setGrouping}
        period={period}
        onPeriodChange={handlePeriodChange}
        dateRange={dateRange}
        onDateChange={handleDateChange}
      />

      <ReportsActions
        view={view}
        onViewChange={(nextView) =>
          setViewState({ section: activeSection, view: nextView })
        }
        onDownloadExcel={handleDownloadExcel}
        onDownloadPdf={handleDownloadPdf}
      />

      {exportError && (
        <p className="reports-export-error" role="alert">
          {exportError}
        </p>
      )}

      <ReportSummary cards={summaryCards} />
      <ReportsViewContent
        view={view}
        activeSection={activeSection}
        report={report}
        lowStockProducts={lowStockProducts}
        lowStockThreshold={lowStockThreshold}
        chartMetric={chartMetric}
        onChartMetricChange={setChartMetric}
        grouping={grouping}
        businessName={businessSettings.businessName}
        rangeDescription={rangeDescription}
      />

      <p className="reports-data-note">
        Report data is calculated from sales and expenses recorded in this
        workspace. Unpaid balances are zero because the current checkout records
        completed, paid sales only.
      </p>
    </section>
  );
}

export default Reports;




