import { getSaleRefundEntries } from "../../sale-refund-reporting.js";
import {
  ChartNoAxesCombined,
  Package,
  Receipt,
  ShoppingCart,
} from "lucide-react";
import { formatCurrency } from "../../format-currency.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function parseInputDate(value) {
  if (!value) return null;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function getPaymentLabel(method) {
  if (!method) return "Other";
  if (method.toLowerCase() === "mpesa") return "M-Pesa";
  return method.charAt(0).toUpperCase() + method.slice(1);
}

function formatCustomRange(startDate, endDate) {
  const options = { day: "numeric", month: "short" };
  const startLabel = startDate.toLocaleDateString("en-KE", options);
  const endLabel = endDate.toLocaleDateString("en-KE", options);
  return startLabel === endLabel ? startLabel : startLabel + " – " + endLabel;
}

export function getDashboardDateRange({
  period = "today",
  startDate: customStartDate,
  endDate: customEndDate,
  now = new Date(),
} = {}) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let startDate = today;
  let endDate = today;

  if (period === "yesterday") {
    startDate = addDays(today, -1);
    endDate = startDate;
  } else if (period === "last7") {
    startDate = addDays(today, -6);
  } else if (period === "thisMonth") {
    startDate = new Date(today.getFullYear(), today.getMonth(), 1);
  } else if (period === "custom") {
    startDate = parseInputDate(customStartDate) || addDays(today, -6);
    endDate = parseInputDate(customEndDate) || today;

    if (startDate > endDate) {
      const earlierDate = endDate;
      endDate = startDate;
      startDate = earlierDate;
    }
  }

  const labels = {
    today: "Today",
    yesterday: "Yesterday",
    last7: "Last 7 days",
    thisMonth: "This month",
  };

  return {
    startDate,
    endDate,
    startKey: getDateKey(startDate),
    endKey: getDateKey(endDate),
    label:
      period === "custom"
        ? formatCustomRange(startDate, endDate)
        : labels[period] || labels.today,
  };
}

export function getDashboardMetrics({
  sales,
  products,
  expenses,
  currencySymbol = "KSh",
  range = getDashboardDateRange(),
}) {
  const filteredSales = sales.filter(
    (sale) => sale.date >= range.startKey && sale.date <= range.endKey,
  );
  const filteredExpenses = expenses.filter(
    (expense) => expense.date >= range.startKey && expense.date <= range.endKey,
  );

  const refunds = getSaleRefundEntries(sales).filter(
    (entry) => entry.date >= range.startKey && entry.date <= range.endKey,
  );
  const activity = [...filteredSales, ...refunds];
  const grossSales = filteredSales.reduce(
    (total, sale) => total + Number(sale.total || 0),
    0,
  );
  const refundTotal = -refunds.reduce((sum, refund) => sum + refund.total, 0);
  const salesTotal = grossSales - refundTotal;
  const costTotal = activity.reduce(
    (total, sale) => total + Number(sale.cost || 0),
    0,
  );
  const expenseTotal = filteredExpenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0,
  );
  const lowStockCount = products.filter(
    (product) => Number(product.stock) <= 5,
  ).length;

  const cards = [
    {
      label: "Net sales",
      value: formatCurrency(salesTotal, currencySymbol),
      note: range.label,
      Icon: ChartNoAxesCombined,
      tone: "teal",
    },
    {
      label: "Transactions",
      value: String(filteredSales.length),
      note: "Completed in selected range",
      Icon: Receipt,
      tone: "blue",
    },
    {
      label: "Average sale",
      value: formatCurrency(
        filteredSales.length ? grossSales / filteredSales.length : 0,
        currencySymbol,
      ),
      note: "Per transaction",
      Icon: ShoppingCart,
      tone: "green",
    },
    {
      label: "Low stock",
      value: String(lowStockCount),
      note: "5 units or fewer",
      Icon: Package,
      tone: "gold",
    },
  ];

  const netProfit = salesTotal - costTotal - expenseTotal;
  const profitStatus =
    netProfit > 0 ? "profit" : netProfit < 0 ? "loss" : "neutral";
  const profitItems = [
    { label: "Gross sales", value: formatCurrency(grossSales, currencySymbol) },
    { label: "Refunds", value: formatCurrency(refundTotal, currencySymbol) },
    { label: "Net sales", value: formatCurrency(salesTotal, currencySymbol) },
    { label: "Net sales cost", value: formatCurrency(costTotal, currencySymbol) },
    { label: "Expenses", value: formatCurrency(expenseTotal, currencySymbol) },
    {
      label: "Net profit / loss",
      value: formatCurrency(netProfit, currencySymbol),
      net: true,
      status: profitStatus,
    },
  ];

  const dayCount =
    Math.floor(
      (range.endDate.getTime() - range.startDate.getTime()) / DAY_IN_MS,
    ) + 1;
  const bucketCount = Math.min(7, Math.max(1, dayCount));
  const trend = Array.from({ length: bucketCount }, (_, index) => {
    const firstOffset = Math.floor((index * dayCount) / bucketCount);
    const lastOffset = Math.floor(((index + 1) * dayCount) / bucketCount) - 1;
    const bucketStart = addDays(range.startDate, firstOffset);
    const bucketEnd = addDays(range.startDate, lastOffset);
    const bucketStartKey = getDateKey(bucketStart);
    const bucketEndKey = getDateKey(bucketEnd);
    const total = activity
      .filter(
        (sale) => sale.date >= bucketStartKey && sale.date <= bucketEndKey,
      )
      .reduce((sum, sale) => sum + Number(sale.total || 0), 0);

    let label = bucketStart.toLocaleDateString("en-KE", {
      weekday: "short",
    });

    if (dayCount > 7) {
      const sameMonth =
        bucketStart.getMonth() === bucketEnd.getMonth() &&
        bucketStart.getFullYear() === bucketEnd.getFullYear();
      const endLabel = sameMonth
        ? String(bucketEnd.getDate())
        : bucketEnd.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
          });
      label =
        bucketStart.toLocaleDateString("en-KE", {
          day: "numeric",
          month: "short",
        }) +
        "–" +
        endLabel;
    }

    return { dateKey: bucketStartKey, label, total };
  });

  const paymentTotals = filteredSales.reduce((totals, sale) => {
    const method = getPaymentLabel(sale.paymentMethod);
    totals[method] = (totals[method] || 0) + Number(sale.total || 0);
    return totals;
  }, {});
  const payments = Object.entries(paymentTotals).map(([method, amount]) => ({
    method,
    amount,
  }));

  return { cards, profitItems, trend, payments, salesTotal, grossSales, filteredSales };
}
