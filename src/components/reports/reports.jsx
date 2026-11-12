import { useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import useReportData from "./use-report-data";
import ReportSummary from "./report-summary";
import ReportsActions from "./reports-actions";
import ReportsFilters from "./reports-filters";
import ReportsHeading from "./reports-heading";
import ReportsViewContent from "./reports-view-content";
import { downloadReportPdf } from "./report-pdf";
import { downloadExcel } from "../data-exchange/file-exchange";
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
      label: "Gross sales",
      value: formatReportCurrency(report.grossSales, businessSettings.currencySymbol),
      note: "Before refunds",
      tone: "teal",
    },
    {
      label: "Refunds",
      value: formatReportCurrency(report.refundTotal, businessSettings.currencySymbol),
      note: "Recorded in this period",
      tone: "gold",
    },
    {
      label: "Net sales",
      value: formatReportCurrency(report.salesTotal, businessSettings.currencySymbol),
      note: "After refunds",
      tone: "teal",
    },
    {
      label: "Net profit / loss",
      value: formatReportCurrency(report.netTotal, businessSettings.currencySymbol),
      note: "After net sales costs and expenses",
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

  async function handleDownloadExcel() {
    setExportError("");
    try {
      const summaryRows = [
        { metric: "Business", value: businessSettings.businessName },
        { metric: "From", value: fromDate },
        { metric: "To", value: toDate },
        { metric: "Gross sales", value: report.grossSales },
        { metric: "Refunds", value: report.refundTotal },
        { metric: "Net sales", value: report.salesTotal },
        { metric: "Net sales cost", value: report.costTotal },
        { metric: "Net profit / loss", value: report.netTotal },
        { metric: "Expenses", value: report.expenseTotal },
        { metric: "Orders", value: report.orders },
        { metric: "Average sale", value: report.averageSale },
        { metric: "Unpaid balances", value: report.unpaidBalance },
      ];
      const workbookSheets = [
        {
          name: "Summary",
          columns: [
            { header: "Measure", key: "metric", width: 28 },
            { header: "Value", key: "value", width: 28 },
          ],
          rows: summaryRows,
        },
        {
          name: "Period breakdown",
          columns: [
            { header: "Period", key: "label", width: 22 },
            { header: `Revenue (${businessSettings.currencySymbol})`, key: "revenue", width: 18, numFmt: "#,##0.00" },
            { header: `Product cost (${businessSettings.currencySymbol})`, key: "cost", width: 18, numFmt: "#,##0.00" },
            { header: `Expenses (${businessSettings.currencySymbol})`, key: "expenses", width: 18, numFmt: "#,##0.00" },
            { header: `Net profit / loss (${businessSettings.currencySymbol})`, key: "netProfit", width: 21, numFmt: "#,##0.00" },
            { header: "Orders", key: "orders", width: 12, numFmt: "0" },
          ],
          rows: report.buckets,
        },
        {
          name: "Top products",
          columns: [
            { header: "Photo", key: "photo", width: 12, image: true, imageKey: "imageUrl", value: () => "" },
            { header: "Product", key: "name", width: 32 },
            { header: "Units sold", key: "quantity", width: 14, numFmt: "0" },
            { header: `Sales (${businessSettings.currencySymbol})`, key: "sales", width: 18, numFmt: "#,##0.00" },
          ],
          rows: report.products.map((item) => ({
            ...item,
            imageUrl: products.find((product) => product.name === item.name)?.imageUrl ?? "",
          })),
        },
        {
          name: "Busiest times",
          columns: [
            { header: "Time", key: "label", width: 22 },
            { header: "Transactions", key: "orders", width: 18, numFmt: "0" },
            { header: `Revenue (${businessSettings.currencySymbol})`, key: "revenue", width: 18, numFmt: "#,##0.00" },
          ],
          rows: report.salesByHour,
        },
        {
          name: "Low stock",
          columns: [
            { header: "Photo", key: "photo", width: 12, image: true, imageKey: "imageUrl", value: () => "" },
            { header: "Product", key: "name", width: 30 },
            { header: "SKU", key: "sku", width: 20 },
            { header: "Category", key: "category", width: 22 },
            { header: "In stock", key: "stock", width: 14 },
          ],
          rows: lowStockProducts.map((product) => ({ ...product, imageUrl: product.imageUrl ?? "" })),
        },
        {
          name: "Expenses",
          columns: [
            { header: "Date", key: "date", width: 16 },
            { header: "Category", key: "category", width: 22 },
            { header: "Description", key: "description", width: 36 },
            { header: `Amount (${businessSettings.currencySymbol})`, key: "amount", width: 18, numFmt: "#,##0.00" },
            { header: "Payment method", key: "paymentMethod", width: 20 },
          ],
          rows: report.expenses,
        },
      ];

      await downloadExcel({
        filename: `counter-pos-report-${fromDate}-to-${toDate}`,
        sheets: workbookSheets,
      });
    } catch {
      setExportError("The Excel workbook could not be created. Please try again.");
    }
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




