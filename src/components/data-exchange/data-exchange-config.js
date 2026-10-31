import { formatExchangeCurrency } from "./file-exchange";

export function getDataExport(entity, records, { currencySymbol = "KSh", products = [] } = {}) {
  const money = (value) => formatExchangeCurrency(value, currencySymbol);

  if (entity === "products") {
    return {
      title: "Products & stock",
      filename: "products-stock",
      columns: [
        { header: "Photo", key: "photo", width: 0.65, image: true, imageKey: "imageUrl", value: () => "" },
        { header: "Product", key: "name", width: 2.2 },
        { header: "Category", key: "category", width: 1.4 },
        { header: "SKU", key: "sku", width: 1.2 },
        {
          header: `Buying price (${currencySymbol})`, key: "buyPrice", width: 1.2,
          value: (product) => money(product.buyPrice), excelValue: (product) => Number(product.buyPrice || 0), numFmt: "#,##0.00",
        },
        {
          header: `Selling price (${currencySymbol})`, key: "sellPrice", width: 1.2,
          value: (product) => money(product.sellPrice), excelValue: (product) => Number(product.sellPrice || 0), numFmt: "#,##0.00",
        },
        { header: "Stock", key: "stock", width: 0.7 },
        {
          header: "Image URL",
          key: "imageUrl",
          width: 2.7,
          value: (product) => product.imageUrl?.startsWith("data:") ? "" : product.imageUrl ?? "",
        },
      ],
      rows: records,
    };
  }

  if (entity === "services") {
    return {
      title: "Services",
      filename: "services",
      columns: [
        { header: "Service", key: "name", width: 1.5 },
        { header: "Description", key: "description", width: 3.5 },
        { header: "Price", key: "price", width: 1.2, value: () => "Set at checkout" },
      ],
      rows: records,
    };
  }

  if (entity === "categories") {
    return {
      title: "Categories",
      filename: "categories",
      columns: [
        { header: "Category", key: "name", width: 1.5 },
        { header: "Description", key: "description", width: 3 },
        { header: "Products", key: "productCount", width: 0.8 },
      ],
      rows: records.map((category) => ({
        ...category,
        productCount: products.filter((product) => product.category === category.name).length,
      })),
    };
  }

  if (entity === "customers") {
    return {
      title: "Customers",
      filename: "customers",
      columns: [
        { header: "Customer", key: "name", width: 1.7 },
        { header: "Phone", key: "phone", width: 1.4 },
        { header: "Email", key: "email", width: 2.4 },
      ],
      rows: records,
    };
  }

  if (entity === "expenses") {
    return {
      title: "Expenses",
      filename: "expenses",
      columns: [
        { header: "Date", key: "date", width: 1.1 },
        { header: "Category", key: "category", width: 1.1 },
        { header: "Description", key: "description", width: 2.2 },
        {
          header: `Amount (${currencySymbol})`, key: "amount", width: 1.2,
          value: (expense) => money(expense.amount), excelValue: (expense) => Number(expense.amount || 0), numFmt: "#,##0.00",
        },
        { header: "Payment method", key: "paymentMethod", width: 1.4 },
      ],
      rows: records,
    };
  }

  if (entity === "sales") {
    return {
      title: "Sales history",
      filename: "sales-history",
      columns: [
        { header: "Receipt", key: "receiptNumber", width: 1.1 },
        { header: "Date", key: "completedAt", width: 1.6 },
        { header: "Customer", key: "customerName", width: 1.6 },
        { header: "Items", key: "itemSummary", width: 2.8 },
        { header: "Payment", key: "paymentMethod", width: 1.1 },
        {
          header: `Total (${currencySymbol})`, key: "total", width: 1.2,
          value: (sale) => money(sale.total), excelValue: (sale) => Number(sale.total || 0), numFmt: "#,##0.00",
        },
      ],
      rows: records.map((sale) => ({
        ...sale,
        completedAt: sale.completedAt ? new Date(sale.completedAt).toLocaleString() : sale.date,
        itemSummary: (sale.items ?? []).map((item) => `${item.name} × ${item.quantity}`).join("; "),
      })),
    };
  }

  return { title: "Records", filename: "records", columns: [], rows: [] };
}
