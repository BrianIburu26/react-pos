import { useMemo, useState } from "react";
import {
  Banknote,
  ChartNoAxesCombined,
  CircleDollarSign,
  Download,
  Package,
  Wallet,
} from "lucide-react";
import { formatReportCurrency } from "./report-data";
import usePosData from "../../contexts/use-pos-data";
import ReportPaymentMethods from "./report-payment-methods";
import ReportSalesTrend from "./report-sales-trend";
import ReportSummary from "./report-summary";
import ReportTopProducts from "./report-top-products";

const dateRangeOptions = [
  { value: "today", label: "Today" },
  { value: "7days", label: "Last 7 days" },
  { value: "month", label: "This month" },
];

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateRangeStart(range) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (range === "today") {
    return getLocalDateKey(today);
  }

  if (range === "month") {
    today.setDate(1);
    return getLocalDateKey(today);
  }

  today.setDate(today.getDate() - 6);
  return getLocalDateKey(today);
}

function buildTrendBuckets(range, sales, expenses) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (range === "month") {
    const daysInMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
    ).getDate();
    const weekBuckets = Array.from(
      { length: Math.ceil(daysInMonth / 7) },
      (_, index) => ({
        label: `Week ${index + 1}`,
        sales: 0,
        expenses: 0,
      }),
    );

    sales.forEach((sale) => {
      const date = new Date(`${sale.date}T00:00:00`);
      const index = Math.min(4, Math.floor((date.getDate() - 1) / 7));
      weekBuckets[index].sales += sale.total;
    });

    expenses.forEach((expense) => {
      const date = new Date(`${expense.date}T00:00:00`);
      const index = Math.min(4, Math.floor((date.getDate() - 1) / 7));
      weekBuckets[index].expenses += expense.amount;
    });

    return weekBuckets;
  }

  const daysToShow = range === "today" ? 1 : 7;
  return Array.from({ length: daysToShow }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (daysToShow - index - 1));
    const dateKey = getLocalDateKey(date);

    return {
      label:
        range === "today"
          ? "Today"
          : date.toLocaleDateString("en-KE", { weekday: "short" }),
      sales: sales
        .filter((sale) => sale.date === dateKey)
        .reduce((total, sale) => total + sale.total, 0),
      expenses: expenses
        .filter((expense) => expense.date === dateKey)
        .reduce((total, expense) => total + expense.amount, 0),
    };
  });
}

function Reports() {
  const [dateRange, setDateRange] = useState("7days");
  const { sales: allSales, expenses: allExpenses } = usePosData();

  const report = useMemo(() => {
    const startDate = getDateRangeStart(dateRange);
    const sales = allSales.filter((sale) => sale.date >= startDate);
    const expenses = allExpenses.filter((expense) => expense.date >= startDate);
    const salesTotal = sales.reduce((total, sale) => total + sale.total, 0);
    const costTotal = sales.reduce((total, sale) => total + sale.cost, 0);
    const expenseTotal = expenses.reduce(
      (total, expense) => total + expense.amount,
      0,
    );
    const netTotal = salesTotal - costTotal - expenseTotal;

    const paymentTotals = sales.reduce((totals, sale) => {
      const method =
        sale.paymentMethod === "mpesa"
          ? "M-Pesa"
          : sale.paymentMethod.charAt(0).toUpperCase() +
            sale.paymentMethod.slice(1);
      totals[method] = (totals[method] ?? 0) + sale.total;
      return totals;
    }, {});

    const productTotals = sales.reduce((totals, sale) => {
      sale.items
        .filter((item) => item.type !== "service")
        .forEach((product) => {
          const current = totals[product.name] ?? {
            name: product.name,
            quantity: 0,
            sales: 0,
          };
          current.quantity += product.quantity;
          current.sales += product.lineTotal;
          totals[product.name] = current;
        });
      return totals;
    }, {});

    return {
      sales,
      expenses,
      salesTotal,
      costTotal,
      expenseTotal,
      netTotal,
      payments: Object.entries(paymentTotals)
        .map(([method, amount]) => ({ method, amount }))
        .sort((a, b) => b.amount - a.amount),
      products: Object.values(productTotals)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5),
      trend: buildTrendBuckets(dateRange, sales, expenses),
    };
  }, [allExpenses, allSales, dateRange]);

  const summaryCards = [
    {
      label: "Sales revenue",
      value: formatReportCurrency(report.salesTotal),
      note: `${report.sales.length} completed sales`,
      Icon: ChartNoAxesCombined,
      tone: "teal",
    },
    {
      label: "Product cost",
      value: formatReportCurrency(report.costTotal),
      note: "Cost of items sold",
      Icon: Package,
      tone: "blue",
    },
    {
      label: "Expenses",
      value: formatReportCurrency(report.expenseTotal),
      note: `${report.expenses.length} recorded expenses`,
      Icon: Wallet,
      tone: "gold",
    },
    {
      label: "Net profit / loss",
      value: formatReportCurrency(report.netTotal),
      note: "Revenue minus costs and expenses",
      Icon: CircleDollarSign,
      tone: "green",
    },
  ];

  function handleDownloadCsv() {
    const rows = [
      [
        "Date",
        "Receipt",
        "Sales revenue",
        "Product cost",
        "Payment method",
        "Items sold",
      ],
      ...report.sales.map((sale) => [
        sale.date,
        sale.receiptNumber,
        sale.total,
        sale.cost,
        sale.paymentMethod,
        sale.items
          .map((product) => `${product.name} × ${product.quantity}`)
          .join("; "),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = `counter-pos-report-${dateRange}.csv`;
    downloadLink.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const selectedRangeLabel = dateRangeOptions.find(
    (option) => option.value === dateRange,
  )?.label;

  return (
    <section className="dashboard-panel reports-panel">
      <header className="reports-heading">
        <div>
          <p className="reports-eyebrow">BUSINESS PERFORMANCE</p>
          <h2>Reports</h2>
          <p>Review sales, costs, expenses, and product performance.</p>
        </div>

        <div className="reports-toolbar">
          <label htmlFor="reports-date-range">Date range</label>
          <select
            id="reports-date-range"
            value={dateRange}
            onChange={(event) => setDateRange(event.target.value)}
          >
            {dateRangeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button type="button" onClick={handleDownloadCsv}>
            <Download size={16} aria-hidden="true" />
            Download CSV
          </button>
        </div>
      </header>

      <p className="reports-preview-note">
        <Banknote size={15} aria-hidden="true" />
        Demo figures for {selectedRangeLabel?.toLowerCase()}. Completed sales,
        stock, and expenses stay in sync during this visit; refreshing resets
        the demo until we connect the database.
      </p>

      <ReportSummary cards={summaryCards} />

      <div className="reports-content-grid">
        <ReportSalesTrend buckets={report.trend} />
        <ReportPaymentMethods
          payments={report.payments}
          totalSales={report.salesTotal}
        />
      </div>

      <ReportTopProducts products={report.products} />
    </section>
  );
}

export default Reports;
