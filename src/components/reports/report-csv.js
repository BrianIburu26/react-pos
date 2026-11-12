function quoteCsvCell(value) {
  return '"' + String(value ?? "").replaceAll('"', '""') + '"';
}

export function downloadReportCsv({ report, lowStockProducts, fromDate, toDate }) {
  const rows = [
    ["Counter POS report"],
    ["From", fromDate, "To", toDate],
    [],
    ["Summary", "Amount"],
    ["Gross sales", report.grossSales],
    ["Refunds", report.refundTotal],
    ["Net sales", report.salesTotal],
    ["Net sales cost", report.costTotal],
    ["Net profit / loss", report.netTotal],
    ["Expenses", report.expenseTotal],
    ["Orders", report.orders],
    ["Average sale", report.averageSale],
    ["Unpaid balances", report.unpaidBalance],
    [],
    ["Period", "Revenue", "Net profit / loss", "Expenses", "Orders"],
    ...report.buckets.map((bucket) => [
      bucket.label,
      bucket.revenue,
      bucket.netProfit,
      bucket.expenses,
      bucket.orders,
    ]),
    [],
    ["Top-selling products", "Units sold", "Sales"],
    ...report.products.map((product) => [
      product.name,
      product.quantity,
      product.sales,
    ]),
    [],
    ["Busiest sales times", "Transactions", "Revenue"],
    ...report.salesByHour
      .slice(0, 5)
      .map((period) => [period.label, period.orders, period.revenue]),
    [],
    ["Low-stock products", "SKU", "Category", "In stock"],
    ...lowStockProducts.map((product) => [
      product.name,
      product.sku,
      product.category,
      product.stock,
    ]),
  ];

  const csv =
    "\uFEFF" + rows.map((row) => row.map(quoteCsvCell).join(",")).join("\r\n");
  const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "counter-pos-report-" + fromDate + "-to-" + toDate + ".csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
