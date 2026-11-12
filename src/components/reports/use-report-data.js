import { getSaleRefundEntries } from "../../sale-refund-reporting.js";
import { useMemo } from "react";
import { buildReportBuckets, formatReportHourRange } from "./report-data";

function useReportData({ sales: allSales, expenses: allExpenses, products, fromDate, toDate, grouping }) {
  const lowStockProducts = useMemo(
    () =>
      products
        .filter((product) => Number(product.stock || 0) <= 5)
        .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0)),
    [products],
  );

  const report = useMemo(() => {
    const sales = allSales.filter(
      (sale) => sale.date >= fromDate && sale.date <= toDate,
    );
    const expenses = allExpenses.filter(
      (expense) => expense.date >= fromDate && expense.date <= toDate,
    );

    const refunds = getSaleRefundEntries(allSales).filter(
      (entry) => entry.date >= fromDate && entry.date <= toDate,
    );
    const activity = [...sales, ...refunds];
    const grossSales = sales.reduce(
      (total, sale) => total + Number(sale.total || 0),
      0,
    );
    const refundTotal = -refunds.reduce((sum, refund) => sum + refund.total, 0);
    const salesTotal = grossSales - refundTotal;
    const costTotal = activity.reduce(
      (total, sale) => total + Number(sale.cost || 0),
      0,
    );
    const expenseTotal = expenses.reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0,
    );
    const netTotal = salesTotal - costTotal - expenseTotal;

    const payments = sales.reduce((totals, sale) => {
      const paymentMethod = String(sale.paymentMethod || "Other");
      const method =
        paymentMethod.toLowerCase() === "mpesa"
          ? "M-Pesa"
          : paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1);
      totals[method] = (totals[method] || 0) + Number(sale.total || 0);
      return totals;
    }, {});

    const productTotals = sales.reduce((totals, sale) => {
      sale.items
        .filter((item) => item.type !== "service")
        .forEach((item) => {
          const current = totals[item.name] || {
            name: item.name,
            quantity: 0,
            sales: 0,
          };
          current.quantity += Number(item.quantity || 0);
          current.sales += Number(item.lineTotal || 0);
          totals[item.name] = current;
        });
      return totals;
    }, {});

    const buckets = buildReportBuckets(
      fromDate,
      toDate,
      grouping,
      activity,
      expenses,
    );

    const hourlyTotals = sales.reduce((totals, sale) => {
      if (!sale.completedAt) return totals;
      const completedAt = new Date(sale.completedAt);
      if (Number.isNaN(completedAt.getTime())) return totals;
      const hour = completedAt.getHours();
      const current = totals[hour] || { hour, orders: 0, revenue: 0 };
      current.orders += 1;
      current.revenue += Number(sale.total || 0);
      totals[hour] = current;
      return totals;
    }, {});

    const salesByHour = Object.values(hourlyTotals)
      .map((period) => ({
        ...period,
        label: formatReportHourRange(period.hour),
      }))
      .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders);

    return {
      sales,
      expenses,
      salesTotal,
      grossSales,
      refundTotal,
      costTotal,
      expenseTotal,
      netTotal,
      averageSale: sales.length ? grossSales / sales.length : 0,
      orders: sales.length,
      unpaidBalance: 0,
      payments: Object.entries(payments)
        .map(([method, amount]) => ({ method, amount }))
        .sort((a, b) => b.amount - a.amount),
      products: Object.values(productTotals)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5),
      salesByHour,
      buckets,
    };
  }, [allExpenses, allSales, fromDate, grouping, toDate]);

  return { report, lowStockProducts };
}

export default useReportData;
