import {
  ChartNoAxesCombined,
  Package,
  Receipt,
  ShoppingCart,
} from "lucide-react";

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatCurrency(amount) {
  return `KSh ${Number(amount).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getPaymentLabel(method) {
  if (method === "mpesa") return "M-Pesa";
  return method.charAt(0).toUpperCase() + method.slice(1);
}

export function getDashboardMetrics({ sales, products, expenses }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = getDateKey(today);
  const todaySales = sales.filter((sale) => sale.date === todayKey);
  const todayExpenses = expenses.filter((expense) => expense.date === todayKey);
  const salesTotal = todaySales.reduce((total, sale) => total + sale.total, 0);
  const costTotal = todaySales.reduce((total, sale) => total + sale.cost, 0);
  const expenseTotal = todayExpenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );
  const lowStockCount = products.filter(
    (product) => Number(product.stock) <= 5,
  ).length;

  const cards = [
    {
      label: "Total sales",
      value: formatCurrency(salesTotal),
      note: "Today",
      Icon: ChartNoAxesCombined,
      tone: "teal",
    },
    {
      label: "Transactions",
      value: String(todaySales.length),
      note: "Completed sales today",
      Icon: Receipt,
      tone: "blue",
    },
    {
      label: "Average sale",
      value: formatCurrency(todaySales.length ? salesTotal / todaySales.length : 0),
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

  const profitItems = [
    { label: "Sales revenue", value: formatCurrency(salesTotal) },
    { label: "Product cost", value: formatCurrency(costTotal) },
    { label: "Expenses", value: formatCurrency(expenseTotal) },
    {
      label: "Net profit / loss",
      value: formatCurrency(salesTotal - costTotal - expenseTotal),
      net: true,
    },
  ];

  const trend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const dateKey = getDateKey(date);

    return {
      dateKey,
      label: date.toLocaleDateString("en-KE", { weekday: "short" }),
      total: sales
        .filter((sale) => sale.date === dateKey)
        .reduce((sum, sale) => sum + sale.total, 0),
    };
  });

  const paymentTotals = todaySales.reduce((totals, sale) => {
    const method = getPaymentLabel(sale.paymentMethod);
    totals[method] = (totals[method] ?? 0) + sale.total;
    return totals;
  }, {});
  const payments = Object.entries(paymentTotals).map(([method, amount]) => ({
    method,
    amount,
  }));

  return { cards, profitItems, trend, payments, salesTotal };
}
