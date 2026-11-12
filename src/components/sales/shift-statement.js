import { formatCurrency } from "../../format-currency.js";

const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Africa/Nairobi", dateStyle: "short", timeStyle: "medium",
});
const columns = ["Time (EAT)", "Receipt", "Action", "Method", "Handled by", "M-Pesa code", "Received / refunded", "Change", "Net amount"];
const methodLabel = (channel) => channel === "cash" ? "Cash" : "M-Pesa";
const amount = (value) => value / 100;

function getRows(entries) {
  return entries.map((entry) => [
    clock.format(new Date(entry.at)), entry.receipt, entry.kind, methodLabel(entry.channel),
    entry.actor ?? "Unrecorded", entry.reference, amount(entry.received), amount(entry.change),
    amount(entry.received - entry.change),
  ]);
}

function getTotals(entries) {
  const totals = { cash: 0, mpesa: 0 };
  for (const entry of entries) totals[entry.channel] += entry.received - entry.change;
  return totals;
}

function quoteCsv(value) {
  let cell = String(value ?? "");
  if (typeof value === "string" && /^[\s\uFEFF]*[=+\-@]/.test(cell)) cell = "'" + cell;
  return '"' + cell.replaceAll('"', '""') + '"';
}

export function buildShiftStatementCsv({ entries, day, businessName, currency, limited }) {
  const totals = getTotals(entries);
  const rows = [
    ["Shift transaction statement", businessName],
    ["Business date (EAT)", day],
    ["Currency", currency],
    ["Net cash movement", amount(totals.cash)],
    ["Net M-Pesa receipts", amount(totals.mpesa)],
    ...(limited ? [["Coverage", "The workspace loaded 1,000 sales. Older activity may be missing."]] : []),
    [],
    columns,
    ...getRows(entries),
  ];
  return "\uFEFF" + rows.map((row) => row.map(quoteCsv).join(",")).join("\r\n");
}

export function downloadShiftStatementCsv(statement) {
  const url = URL.createObjectURL(new Blob([buildShiftStatementCsv(statement)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "shift-transactions-" + statement.day + ".csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadShiftStatementPdf({ entries, day, businessName, currency, limited }) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape" });
  const totals = getTotals(entries);
  const money = (value) => formatCurrency(value, currency);
  const margin = 12;
  const widths = [32, 33, 21, 19, 42, 29, 33, 29, 35];
  const pageHeight = pdf.internal.pageSize.getHeight();

  function header() {
    pdf.setTextColor(13, 56, 88);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.text("Shift transaction statement", margin, 15);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(pdf.splitTextToSize(businessName || "Counter POS", 270).slice(0, 2), margin, 22);
    pdf.text(day + " (EAT)  |  Cash " + money(amount(totals.cash)) + "  |  M-Pesa " + money(amount(totals.mpesa)), margin, 33);
    if (limited) pdf.text("Coverage limited to 1,000 loaded sales. Older activity may be missing.", margin, 38);
    pdf.setFillColor(224, 241, 253);
    pdf.rect(margin, 42, widths.reduce((sum, width) => sum + width, 0), 10, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    let x = margin;
    columns.forEach((label, index) => {
      pdf.text(pdf.splitTextToSize(label, widths[index] - 4), x + 2, 46);
      x += widths[index];
    });
    pdf.setFont("helvetica", "normal");
    return 53;
  }

  let y = header();
  for (const row of getRows(entries)) {
    const cells = row.map((cell, index) =>
      pdf.splitTextToSize(index >= 6 ? money(cell) : String(cell || "-"), widths[index] - 4).slice(0, 6));
    const height = 3 + 3.4 * Math.max(...cells.map((cell) => cell.length));
    if (y + height > pageHeight - 14) {
      pdf.addPage();
      y = header();
    }
    let x = margin;
    cells.forEach((lines, index) => {
      pdf.text(lines, x + 2, y + 4);
      x += widths[index];
    });
    y += height;
    pdf.setDrawColor(211, 226, 236);
    pdf.line(margin, y, x, y);
  }
  pdf.save("shift-transactions-" + day + ".pdf");
}

