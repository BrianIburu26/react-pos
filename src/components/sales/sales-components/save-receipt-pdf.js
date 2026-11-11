import { jsPDF } from "jspdf";
import { formatCurrency } from "../../../format-currency.js";

function formatPaymentMethod(method) {
  return String(method || "cash")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function saveReceiptPdf(sale, businessSettings = {}) {
  const formatMoney = (amount) =>
    formatCurrency(amount, businessSettings.currencySymbol);
  const items = sale.items ?? [];
  const serviceCheckout = sale.serviceCheckout;
  const balance = Number(sale.installmentBalance ?? serviceCheckout?.balance ?? Math.max(0, sale.total - (sale.amountPaid ?? sale.total)));
  const change = Number(sale.changeDue ?? 0);
  const margin = 5;
  const receiptWidth = businessSettings.receiptWidth === "58mm" ? 58 : 80;
  const contentWidth = receiptWidth - margin * 2;
  const rightEdge = receiptWidth - margin;
  const businessName = businessSettings.businessName || "Counter POS";
  const charsPerLine = receiptWidth === 58 ? 18 : 29;
  const itemCount = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
  const saleDate = new Date(sale.completedAt).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const metaRows = [
    ["Receipt number", sale.receiptNumber],
    ["Date and time", saleDate],
    ["Customer", sale.customerName || "Walk-in customer"],
    ["Payment method", formatPaymentMethod(sale.paymentMethod)],
  ];

  if (serviceCheckout) {
    const status = serviceCheckout.status ?? serviceCheckout.request.status;
    metaRows.push(
      ["Service status", status === "ongoing" ? "Ongoing" : "Completed"],
      ["Amount paid", formatMoney(sale.amountPaid)],
      ["Balance due", formatMoney(balance)],
    );
    if (change > 0) metaRows.push(["Cash change", formatMoney(change)]);
  }

  if (!serviceCheckout && (balance > 0 || sale.installment)) {
    metaRows.push(["Amount paid", formatMoney(sale.installment ? sale.total : sale.amountPaid)], ["Balance due", formatMoney(balance)]);
  }
  if (!sale.installment && sale.mpesaCode) metaRows.push(["M-Pesa code", sale.mpesaCode]);
  if (!sale.installment && Number(sale.discount) > 0) metaRows.push(["Discount", formatMoney(sale.discount)]);
  if (sale.installment) metaRows.push(["Payment reference", sale.paymentReference]);
  if (!serviceCheckout && change > 0) {
    metaRows.push(["Cash received", formatMoney(sale.amountPaid)], ["Cash change", formatMoney(change)]);
  }

  if (businessSettings.includeContact && businessSettings.businessPhone) {
    metaRows.push(["Phone", businessSettings.businessPhone]);
  }

  if (businessSettings.includeContact && businessSettings.businessEmail) {
    metaRows.push(["Email", businessSettings.businessEmail]);
  }

  const serviceDescriptionLines = items.reduce(
    (count, item) =>
      count +
      (item.type === "service"
        ? Math.max(
            1,
            Math.ceil(String(item.description || "").length / charsPerLine),
          )
        : 0),
    0,
  );
  const serviceCount = items.filter((item) => item.type === "service").length;
  const itemNameLines = items.reduce(
    (count, item) =>
      count + Math.max(1, Math.ceil(String(item.name).length / charsPerLine)),
    0,
  );
  const metaValueLines = metaRows.reduce(
    (count, row) =>
      count + Math.max(1, Math.ceil(String(row[1]).length / charsPerLine)),
    0,
  );
  const businessNameLines = Math.max(
    1,
    Math.ceil(businessName.length / charsPerLine),
  );
  const pageHeight =
    95 +
    businessNameLines * 5 +
    metaValueLines * 3.5 +
    itemNameLines * 3.5 +
    items.length * 6.5 +
    serviceDescriptionLines * 3.2 +
    serviceCount * 2;

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [receiptWidth, pageHeight],
  });

  let y = 22;

  // Teal brand strip and a compact Counter POS mark.
  pdf.setFillColor(7, 139, 166);
  pdf.rect(0, 0, receiptWidth, 2, "F");
  pdf.setFillColor(7, 139, 166);
  pdf.roundedRect(receiptWidth / 2 - 5, 7, 10, 9, 2, 2, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6);
  pdf.setTextColor(255, 255, 255);
  pdf.text("CP", receiptWidth / 2, 12.8, { align: "center" });

  pdf.setTextColor(24, 50, 60);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  const businessNameText = pdf.splitTextToSize(businessName, contentWidth);
  pdf.text(businessNameText, receiptWidth / 2, y, { align: "center" });
  y += businessNameText.length * 5 + 2;

  pdf.setTextColor(7, 139, 166);
  pdf.setFontSize(7);
  pdf.text(sale.installment ? "PAYMENT RECEIPT" : "OFFICIAL SALES RECEIPT", receiptWidth / 2, y, {
    align: "center",
  });
  y += 5;

  pdf.setTextColor(102, 123, 131);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.text("Thank you for shopping with us", receiptWidth / 2, y, {
    align: "center",
  });
  y += 5;

  pdf.setDrawColor(203, 217, 222);
  pdf.line(margin, y, rightEdge, y);
  y += 5;

  pdf.setFontSize(7.5);
  for (const [label, value] of metaRows) {
    const valueLines = pdf.splitTextToSize(
      String(value),
      contentWidth * 0.62,
    );
    const rowHeight = Math.max(4, valueLines.length * 3.5);

    pdf.setTextColor(102, 123, 131);
    pdf.text(label, margin, y);
    pdf.setTextColor(35, 63, 73);
    pdf.text(valueLines, rightEdge, y, { align: "right" });
    y += rowHeight + 1;
  }

  y += 1;
  pdf.setDrawColor(203, 217, 222);
  pdf.line(margin, y, rightEdge, y);
  y += 5;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  pdf.setTextColor(102, 123, 131);
  pdf.text("ITEM", margin, y);
  pdf.text("AMOUNT", rightEdge, y, { align: "right" });
  y += 5;

  for (const item of items) {
    const nameLines = pdf.splitTextToSize(
      String(item.name),
      contentWidth,
    );

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(24, 50, 60);
    pdf.text(nameLines, margin, y);
    y += nameLines.length * 3.8;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(102, 123, 131);
    pdf.text(
      `${item.quantity} × ${formatMoney(item.unitPrice)}`,
      margin,
      y,
    );
    pdf.setTextColor(35, 63, 73);
    pdf.text(formatMoney(item.lineTotal), rightEdge, y, { align: "right" });
    y += 4;

    if (item.type === "service" && item.description) {
      const descriptionLines = pdf.splitTextToSize(
        `Service: ${item.description}`,
        contentWidth,
      );
      pdf.setFontSize(6.5);
      pdf.setTextColor(102, 123, 131);
      pdf.text(descriptionLines, margin, y);
      y += descriptionLines.length * 3.2 + 2;
    } else {
      y += 2;
    }
  }

  y += 1;
  pdf.setDrawColor(203, 217, 222);
  pdf.line(margin, y, rightEdge, y);
  y += 5;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(102, 123, 131);
  pdf.text("Items purchased", margin, y);
  pdf.setTextColor(35, 63, 73);
  pdf.text(`${itemCount} ${itemCount === 1 ? "item" : "items"}`, rightEdge, y, {
    align: "right",
  });
  y += 7;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.setTextColor(24, 50, 60);
  pdf.text(sale.installment ? "PAYMENT APPLIED" : serviceCheckout || balance > 0 ? "TOTAL" : "TOTAL PAID", margin, y);
  pdf.setFontSize(12);
  pdf.setTextColor(8, 127, 96);
  pdf.text(formatMoney(sale.total), rightEdge, y, { align: "right" });
  y += 8;

  pdf.setDrawColor(203, 217, 222);
  pdf.line(margin, y, rightEdge, y);
  y += 7;

  pdf.setFillColor(239, 249, 244);
  pdf.setDrawColor(201, 234, 220);
  pdf.roundedRect(receiptWidth / 2 - 14, y - 4, 28, 8, 3, 3, "FD");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.setTextColor(8, 127, 96);
  pdf.text(balance > 0 ? "BALANCE DUE" : "PAID", receiptWidth / 2, y + 1, { align: "center" });

  y += 10;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(102, 123, 131);
  pdf.text("We appreciate your business.", receiptWidth / 2, y, {
    align: "center",
  });

  pdf.save(`${sale.paymentReference ?? sale.receiptNumber}.pdf`);
}

