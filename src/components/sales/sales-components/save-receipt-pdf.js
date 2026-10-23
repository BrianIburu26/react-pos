import { jsPDF } from "jspdf";

function formatMoney(amount) {
  return `KSh ${Number(amount).toFixed(2)}`;
}

export function saveReceiptPdf(sale, businessName = "Counter POS") {
  const items = sale.items ?? [];
  const margin = 6;
  const rightEdge = 74;

  // Estimate a receipt height that grows with the number of items.
  const itemLines = items.reduce(
    (count, item) =>
      count + Math.max(1, Math.ceil(String(item.name).length / 30)),
    0,
  );
  const pageHeight = 90 + items.length * 9 + itemLines * 4;

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [80, pageHeight],
  });

  let y = 10;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.text(businessName, 40, y, { align: "center" });
  y += 7;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("SALES RECEIPT", 40, y, { align: "center" });
  y += 7;

  const saleDate = new Date(sale.completedAt).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  pdf.setFontSize(8);
  pdf.text(`Receipt: ${sale.receiptNumber}`, margin, y);
  y += 5;
  pdf.text(`Date: ${saleDate}`, margin, y);
  y += 5;
  pdf.text(`Customer: ${sale.customerName}`, margin, y);
  y += 5;
  pdf.text(`Payment: ${sale.paymentMethod}`, margin, y);
  y += 5;

  pdf.setDrawColor(180, 190, 195);
  pdf.line(margin, y, rightEdge, y);
  y += 5;

  for (const item of items) {
    const nameLines = pdf.splitTextToSize(String(item.name), 66);

    pdf.setFont("helvetica", "bold");
    pdf.text(nameLines, margin, y);
    y += nameLines.length * 4;

    pdf.setFont("helvetica", "normal");
    pdf.text(`${item.quantity} x ${formatMoney(item.unitPrice)}`, margin, y);
    pdf.text(formatMoney(item.lineTotal), rightEdge, y, { align: "right" });
    y += 6;
  }

  pdf.line(margin, y, rightEdge, y);
  y += 7;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("TOTAL PAID", margin, y);
  pdf.text(formatMoney(sale.total), rightEdge, y, { align: "right" });
  y += 9;

  pdf.setFontSize(9);
  pdf.text("Thank you for shopping with us!", 40, y, { align: "center" });

  pdf.save(`${sale.receiptNumber}.pdf`);
}
