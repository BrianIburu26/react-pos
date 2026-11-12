import { formatReportCurrency, formatReportDate } from "./report-data";

const colors = {
  navy: [12, 43, 55],
  teal: [8, 145, 166],
  ink: [28, 51, 61],
  muted: [101, 121, 130],
  line: [220, 231, 235],
  pale: [244, 249, 250],
  green: [19, 133, 91],
  red: [197, 71, 71],
  white: [255, 255, 255],
};

function pdfCurrency(amount, currencySymbol = "KSh") {
  return formatReportCurrency(amount, currencySymbol);
}

function drawFooter(pdf) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const pageCount = pdf.internal.getNumberOfPages();
  const generated = new Date().toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setDrawColor(...colors.line);
    pdf.line(14, pageHeight - 15, pageWidth - 14, pageHeight - 15);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...colors.muted);
    pdf.text("Generated " + generated, 14, pageHeight - 9);
    pdf.text("Counter POS  ·  Page " + page + " of " + pageCount, pageWidth - 14, pageHeight - 9, { align: "right" });
  }
}

function drawPageHeading(pdf, title, subtitle) {
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(...colors.navy);
  pdf.text(title, 14, 17);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(...colors.muted);
  pdf.text(subtitle, 14, 23);
  pdf.setDrawColor(...colors.line);
  pdf.line(14, 27, pdf.internal.pageSize.getWidth() - 14, 27);
}

function drawTableHeader(pdf, y, columns) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const x = 14;
  const width = pageWidth - 28;
  pdf.setFillColor(...colors.navy);
  pdf.roundedRect(x, y, width, 9, 1.5, 1.5, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  pdf.setTextColor(...colors.white);
  columns.forEach((column) => {
    const textX = column.align === "right" ? x + column.x + column.width - 3 : x + column.x + 3;
    pdf.text(column.title, textX, y + 5.8, { align: column.align || "left" });
  });
}

function drawTableRow(pdf, y, columns, values, rowIndex, rowHeight = 9) {
  const x = 14;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const width = pageWidth - 28;
  if (rowIndex % 2 === 0) {
    pdf.setFillColor(...colors.pale);
    pdf.rect(x, y, width, rowHeight, "F");
  }
  pdf.setDrawColor(...colors.line);
  pdf.line(x, y + rowHeight, x + width, y + rowHeight);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.3);
  pdf.setTextColor(...colors.ink);

  columns.forEach((column, index) => {
    if (column.image) {
      const source = values[index];
      const format = source?.startsWith("data:image/png")
        ? "PNG"
        : source?.startsWith("data:image/jpeg") || source?.startsWith("data:image/jpg")
          ? "JPEG"
          : null;
      if (format) {
        try {
          pdf.addImage(source, format, x + column.x + 2, y + 1, column.width - 4, rowHeight - 2);
        } catch {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(7);
          pdf.setTextColor(...colors.muted);
          pdf.text("—", x + column.x + 3, y + rowHeight / 2);
        }
      } else {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7);
        pdf.setTextColor(...colors.muted);
        pdf.text("—", x + column.x + 3, y + rowHeight / 2);
      }
      return;
    }
    if (column.color) pdf.setTextColor(...column.color(values[index]));
    else pdf.setTextColor(...colors.ink);
    const textX = column.align === "right" ? x + column.x + column.width - 3 : x + column.x + 3;
    const maxWidth = column.width - 6;
    const wrapped = pdf.splitTextToSize(String(values[index] ?? "—"), maxWidth);
    pdf.text(wrapped.slice(0, Math.max(1, Math.floor(rowHeight / 3))), textX, y + 5.6, {
      align: column.align || "left",
    });
  });
}

function drawSectionTitle(pdf, title, subtitle, y) {
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(...colors.navy);
  pdf.text(title, 14, y);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.setTextColor(...colors.muted);
  pdf.text(subtitle, 14, y + 5);
  return y + 10;
}

function drawRevenueChart(pdf, buckets, metric, y) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const x = 14;
  const width = pageWidth - 28;
  const height = 52;
  pdf.setFillColor(...colors.pale);
  pdf.setDrawColor(...colors.line);
  pdf.roundedRect(x, y, width, height, 2.5, 2.5, "FD");

  const metricLabels = {
    revenue: "Revenue trend",
    netProfit: "Net profit / loss trend",
    expenses: "Expense trend",
    orders: "Order volume trend",
  };
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8.5);
  pdf.setTextColor(...colors.navy);
  pdf.text(metricLabels[metric] || "Revenue trend", x + 5, y + 8);

  const sampleCount = Math.min(14, buckets.length);
  if (sampleCount === 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...colors.muted);
    pdf.text("No data to chart in this date range.", x + 5, y + 29);
    return y + height;
  }

  const sampled = Array.from({ length: sampleCount }, (_, index) => {
    const sourceIndex = sampleCount === 1 ? 0 : Math.round(index * (buckets.length - 1) / (sampleCount - 1));
    return buckets[sourceIndex];
  });
  const valueFor = (bucket) => metric === "orders" ? Number(bucket.orders || 0) : Number(bucket[metric] || 0);
  const maxAbs = Math.max(1, ...sampled.map((bucket) => Math.abs(valueFor(bucket))));
  const plotLeft = x + 8;
  const plotRight = x + width - 6;
  const baseline = y + 37;
  const plotTop = y + 14;
  const barSlot = (plotRight - plotLeft) / sampleCount;
  const barWidth = Math.min(7, barSlot * 0.56);

  pdf.setDrawColor(...colors.line);
  pdf.line(plotLeft, baseline, plotRight, baseline);
  sampled.forEach((bucket, index) => {
    const value = valueFor(bucket);
    const barHeight = Math.max(0.8, Math.abs(value) / maxAbs * 19);
    const barX = plotLeft + index * barSlot + (barSlot - barWidth) / 2;
    const barY = value >= 0 ? baseline - barHeight : baseline;
    pdf.setFillColor(...(value < 0 ? colors.red : colors.teal));
    pdf.roundedRect(barX, barY, barWidth, barHeight, 0.6, 0.6, "F");

    if (index === 0 || index === sampleCount - 1 || index % Math.ceil(sampleCount / 5) === 0) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(5.8);
      pdf.setTextColor(...colors.muted);
      const label = String(bucket.label || "").slice(0, 12);
      pdf.text(label, barX + barWidth / 2, y + 46, { align: "center" });
    }
  });
  pdf.setDrawColor(...colors.line);
  pdf.line(plotLeft, plotTop, plotLeft, baseline + 1);
  return y + height;
}

export async function downloadReportPdf({
  report,
  fromDate,
  toDate,
  grouping,
  chartMetric,
  businessName,
  currencySymbol = "KSh",
  lowStockProducts,
}) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const titleName = String(businessName || "Counter POS").trim() || "Counter POS";

  pdf.setFillColor(...colors.navy);
  pdf.rect(0, 0, pageWidth, 43, "F");
  pdf.setFillColor(...colors.teal);
  pdf.roundedRect(margin, 10, 13, 13, 3, 3, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(...colors.white);
  pdf.text("CP", margin + 6.5, 18, { align: "center" });
  pdf.setFontSize(8);
  pdf.setTextColor(153, 218, 227);
  pdf.text(titleName.toUpperCase(), margin + 19, 14);
  pdf.setFontSize(17);
  pdf.setTextColor(...colors.white);
  pdf.text("Business performance report", margin + 19, 23);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(212, 229, 233);
  pdf.text(formatReportDate(fromDate) + " to " + formatReportDate(toDate) + "   ·   Grouped " + grouping, margin + 19, 31);
  pdf.setFontSize(7);
  pdf.text("Prepared with Counter POS", margin + 19, 37);

  const summary = [
    ["Gross sales", pdfCurrency(report.grossSales, currencySymbol), colors.teal],
    ["Refunds", pdfCurrency(report.refundTotal, currencySymbol), colors.red],
    ["Net sales", pdfCurrency(report.salesTotal, currencySymbol), colors.teal],
    ["Net sales cost", pdfCurrency(report.costTotal, currencySymbol), colors.ink],
    ["Net profit / loss", pdfCurrency(report.netTotal, currencySymbol), report.netTotal < 0 ? colors.red : colors.green],
    ["Expenses", pdfCurrency(report.expenseTotal, currencySymbol), colors.ink],
    ["Orders", String(report.orders), colors.ink],
    ["Average sale", pdfCurrency(report.averageSale, currencySymbol), colors.ink],
    ["Unpaid balances", pdfCurrency(report.unpaidBalance, currencySymbol), colors.ink],
  ];
  const cardGap = 4;
  const cardWidth = (contentWidth - cardGap * 2) / 3;
  const cardHeight = 20;
  const summaryStart = 50;
  summary.forEach(([label, value, valueColor], index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const x = margin + col * (cardWidth + cardGap);
    const y = summaryStart + row * (cardHeight + 4);
    pdf.setFillColor(...colors.pale);
    pdf.setDrawColor(...colors.line);
    pdf.roundedRect(x, y, cardWidth, cardHeight, 2, 2, "FD");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(...colors.muted);
    pdf.text(label, x + 4, y + 7);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(...valueColor);
    pdf.text(value, x + 4, y + 15);
  });

  const chartStart = summaryStart + Math.ceil(summary.length / 3) * (cardHeight + 4) + 4;
  let y = drawRevenueChart(pdf, report.buckets, chartMetric || "revenue", chartStart) + 7;
  y = drawSectionTitle(pdf, "Period breakdown", "Sales and expense results for each selected interval.", y);
  const breakdownColumns = [
    { title: "Period", x: 0, width: 49 },
    { title: "Revenue", x: 49, width: 34, align: "right" },
    { title: "Net profit / loss", x: 83, width: 44, align: "right" },
    { title: "Expenses", x: 127, width: 37, align: "right" },
    { title: "Orders", x: 164, width: 18, align: "right" },
  ];
  drawTableHeader(pdf, y, breakdownColumns);
  y += 9;
  report.buckets.forEach((bucket, index) => {
    if (y + 10 > pageHeight - 19) {
      pdf.addPage();
      drawPageHeading(pdf, "Period breakdown", titleName + " · " + formatReportDate(fromDate) + " to " + formatReportDate(toDate));
      y = 33;
      drawTableHeader(pdf, y, breakdownColumns);
      y += 9;
    }
    const netColor = (value) => value < 0 ? colors.red : colors.green;
    drawTableRow(pdf, y, breakdownColumns, [
      bucket.label,
      pdfCurrency(bucket.revenue, currencySymbol),
      pdfCurrency(bucket.netProfit, currencySymbol),
      pdfCurrency(bucket.expenses, currencySymbol),
      String(bucket.orders),
    ], index, 9);
    pdf.setTextColor(...netColor(bucket.netProfit));
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.3);
    const netColumn = breakdownColumns[2];
    pdf.text(pdfCurrency(bucket.netProfit, currencySymbol), margin + netColumn.x + netColumn.width - 3, y + 5.6, { align: "right" });
    y += 9;
  });

  pdf.addPage();
  drawPageHeading(pdf, "Product and trading insights", titleName + " · " + formatReportDate(fromDate) + " to " + formatReportDate(toDate));
  y = 35;

  y = drawSectionTitle(pdf, "Top-selling products", "Ranked by units sold during the selected period.", y);
  const productColumns = [
    { title: "Product", x: 0, width: 100 },
    { title: "Units sold", x: 100, width: 32, align: "right" },
    { title: "Sales", x: 132, width: 50, align: "right" },
  ];
  drawTableHeader(pdf, y, productColumns);
  y += 9;
  const topProducts = report.products || [];
  if (topProducts.length === 0) {
    drawTableRow(pdf, y, productColumns, ["No product sales in this period", "—", "—"], 0, 10);
    y += 10;
  } else {
    topProducts.forEach((product, index) => {
      if (y + 10 > pageHeight - 20) {
        pdf.addPage();
        drawPageHeading(pdf, "Product and trading insights", titleName + " · continued");
        y = 35;
        drawTableHeader(pdf, y, productColumns);
        y += 9;
      }
      drawTableRow(pdf, y, productColumns, [product.name, String(product.quantity), pdfCurrency(product.sales, currencySymbol)], index, 10);
      y += 10;
    });
  }

  y += 10;
  if (y + 38 > pageHeight - 20) {
    pdf.addPage();
    drawPageHeading(pdf, "Product and trading insights", titleName + " · continued");
    y = 35;
  }
  y = drawSectionTitle(pdf, "Busiest sales times", "Hours ranked by revenue using your device local time.", y);
  const timeColumns = [
    { title: "Hour", x: 0, width: 90 },
    { title: "Transactions", x: 90, width: 42, align: "right" },
    { title: "Revenue", x: 132, width: 50, align: "right" },
  ];
  drawTableHeader(pdf, y, timeColumns);
  y += 9;
  const salesByHour = report.salesByHour || [];
  if (salesByHour.length === 0) {
    drawTableRow(pdf, y, timeColumns, ["No completed sales with a recorded time", "—", "—"], 0, 10);
    y += 10;
  } else {
    salesByHour.slice(0, 5).forEach((period, index) => {
      if (y + 10 > pageHeight - 20) {
        pdf.addPage();
        drawPageHeading(pdf, "Product and trading insights", titleName + " · continued");
        y = 35;
        drawTableHeader(pdf, y, timeColumns);
        y += 9;
      }
      drawTableRow(pdf, y, timeColumns, [period.label, String(period.orders), pdfCurrency(period.revenue, currencySymbol)], index, 10);
      y += 10;
    });
  }

  y += 10;
  if (y + 38 > pageHeight - 20) {
    pdf.addPage();
    drawPageHeading(pdf, "Inventory snapshot", titleName + " · current stock levels");
    y = 35;
  }
  y = drawSectionTitle(pdf, "Low-stock products", "Current stock at 5 units or fewer. This is a snapshot at export time.", y);
  const stockColumns = [
    { title: "Photo", x: 0, width: 17, image: true },
    { title: "Product", x: 17, width: 68 },
    { title: "SKU", x: 85, width: 50 },
    { title: "Category", x: 135, width: 33 },
    { title: "In stock", x: 168, width: 14, align: "right" },
  ];
  drawTableHeader(pdf, y, stockColumns);
  y += 9;
  const lowStock = lowStockProducts || [];
  if (lowStock.length === 0) {
    drawTableRow(pdf, y, stockColumns, ["", "No products at the low-stock threshold", "—", "—", "—"], 0, 12);
  } else {
    lowStock.forEach((product, index) => {
      if (y + 12 > pageHeight - 20) {
        pdf.addPage();
        drawPageHeading(pdf, "Inventory snapshot", titleName + " · continued");
        y = 35;
        drawTableHeader(pdf, y, stockColumns);
        y += 9;
      }
      drawTableRow(pdf, y, stockColumns, [product.imageUrl || "", product.name, product.sku || "—", product.category || "—", String(product.stock || 0)], index, 12);
      y += 12;
    });
  }

  drawFooter(pdf);
  pdf.save("counter-pos-report-" + fromDate + "-to-" + toDate + ".pdf");
}


