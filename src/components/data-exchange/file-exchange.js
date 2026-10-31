const excelMimeType =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function safeFileName(value) {
  return String(value || "counter-pos-export")
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function valueForColumn(record, column) {
  if (typeof column.value === "function") return column.value(record);
  return record[column.key] ?? "";
}

function excelValueForColumn(record, column) {
  if (typeof column.excelValue === "function") return column.excelValue(record);
  return valueForColumn(record, column);
}

function dataImageDetails(source) {
  if (typeof source !== "string") return null;
  const match = source.match(/^data:image\/(png|jpeg|jpg|gif);base64,([\s\S]+)$/i);
  if (!match) return null;
  return {
    base64: match[2],
    extension: match[1].toLowerCase() === "jpg" ? "jpeg" : match[1].toLowerCase(),
  };
}

async function makeWorkbook(sheets) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Counter POS";
  workbook.created = new Date();

  for (const sheetData of sheets) {
    const worksheet = workbook.addWorksheet(sheetData.name.slice(0, 31));
    worksheet.columns = sheetData.columns.map((column) => ({
      header: column.header,
      key: column.key,
      width: column.width ?? 18,
    }));
    worksheet.views = [{ state: "frozen", ySplit: 1 }];
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: Math.max(1, (sheetData.rows?.length ?? 0) + 1), column: sheetData.columns.length },
    };

    const header = worksheet.getRow(1);
    header.height = 26;
    header.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B7185" } };
      cell.alignment = { vertical: "middle", wrapText: true };
    });

    for (const record of sheetData.rows ?? []) {
      const values = Object.fromEntries(
        sheetData.columns.map((column) => [
          column.key,
          column.image ? "" : excelValueForColumn(record, column),
        ]),
      );
      const row = worksheet.addRow(values);
      row.height = sheetData.columns.some((column) => column.image && record[column.imageKey || "imageUrl"])
        ? 42
        : 22;
      row.alignment = { vertical: "middle", wrapText: true };
      sheetData.columns.forEach((column, index) => {
        if (column.numFmt) worksheet.getCell(row.number, index + 1).numFmt = column.numFmt;
      });

      sheetData.columns.forEach((column, index) => {
        if (!column.image) return;
        const image = dataImageDetails(record[column.imageKey || "imageUrl"]);
        if (!image) return;
        const imageId = workbook.addImage(image);
        worksheet.addImage(imageId, {
          tl: { col: index, row: row.number - 1 },
          ext: { width: 36, height: 36 },
        });
      });
    }
  }

  return workbook;
}

export async function downloadExcel({ filename, sheets }) {
  const workbook = await makeWorkbook(sheets);
  const bytes = await workbook.xlsx.writeBuffer();
  saveBlob(new Blob([bytes], { type: excelMimeType }), `${safeFileName(filename)}.xlsx`);
}

export async function downloadExcelTemplate({ filename, sheetName, columns }) {
  const workbook = await makeWorkbook([
    {
      name: sheetName,
      columns: columns.map((column) => ({ ...column, image: false })),
      rows: [],
    },
  ]);
  const bytes = await workbook.xlsx.writeBuffer();
  saveBlob(new Blob([bytes], { type: excelMimeType }), `${safeFileName(filename)}-template.xlsx`);
}

function imageType(source) {
  if (source?.startsWith("data:image/png")) return "PNG";
  if (source?.startsWith("data:image/gif")) return "GIF";
  if (source?.startsWith("data:image/jpeg") || source?.startsWith("data:image/jpg")) return "JPEG";
  return null;
}

function drawPdfHeader(pdf, title, subtitle, businessName) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  pdf.setFillColor(11, 58, 72);
  pdf.rect(0, 0, pageWidth, 34, "F");
  pdf.setFillColor(12, 151, 174);
  pdf.roundedRect(12, 8, 14, 14, 3, 3, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(255, 255, 255);
  pdf.text("CP", 19, 17, { align: "center" });
  pdf.setFontSize(8);
  pdf.setTextColor(174, 227, 234);
  pdf.text(String(businessName || "Counter POS").slice(0, 70), 31, 12);
  pdf.setFontSize(16);
  pdf.setTextColor(255, 255, 255);
  pdf.text(String(title).slice(0, 90), 31, 21);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(214, 231, 235);
  pdf.text(String(subtitle || "Exported from Counter POS").slice(0, 140), 31, 28);
  return 42;
}

function drawPdfTableHeader(pdf, columns, widths, y, left, tableWidth) {
  pdf.setFillColor(15, 101, 119);
  pdf.roundedRect(left, y, tableWidth, 9, 1.5, 1.5, "F");
  let x = left;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  pdf.setTextColor(255, 255, 255);
  columns.forEach((column, index) => {
    pdf.text(String(column.header).slice(0, 30), x + 2, y + 5.8, {
      maxWidth: widths[index] - 4,
    });
    x += widths[index];
  });
  return y + 9;
}

export async function downloadTablePdf({
  filename,
  title,
  subtitle,
  businessName,
  columns,
  rows,
}) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({
    orientation: columns.length > 5 ? "landscape" : "portrait",
    unit: "mm",
    format: "a4",
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const left = 12;
  const right = 12;
  const tableWidth = pageWidth - left - right;
  const rawWidths = columns.map((column) => Math.max(0.5, Number(column.width) || 1));
  const rawTotal = rawWidths.reduce((sum, width) => sum + width, 0);
  const widths = rawWidths.map((width) => (width / rawTotal) * tableWidth);
  let y = drawPdfHeader(pdf, title, subtitle, businessName);
  y = drawPdfTableHeader(pdf, columns, widths, y, left, tableWidth);

  if (rows.length === 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(87, 108, 117);
    pdf.text("No records to export.", left + 3, y + 9);
  }

  rows.forEach((record, rowIndex) => {
    const linesByColumn = columns.map((column, columnIndex) => {
      if (column.image) return [];
      const rawValue = valueForColumn(record, column);
      const value = rawValue === "" || rawValue == null ? "—" : String(rawValue);
      return pdf.splitTextToSize(value, Math.max(8, widths[columnIndex] - 5)).slice(0, 3);
    });
    const hasPhoto = columns.some(
      (column) => column.image && record[column.imageKey || "imageUrl"] && imageType(record[column.imageKey || "imageUrl"]),
    );
    const rowHeight = Math.max(12, hasPhoto ? 20 : 0, ...linesByColumn.map((lines) => lines.length * 3.6 + 5));

    if (y + rowHeight > pageHeight - 16) {
      pdf.addPage();
      y = drawPdfHeader(pdf, title, `${subtitle || ""} · continued`, businessName);
      y = drawPdfTableHeader(pdf, columns, widths, y, left, tableWidth);
    }

    if (rowIndex % 2 === 0) {
      pdf.setFillColor(242, 248, 249);
      pdf.rect(left, y, tableWidth, rowHeight, "F");
    }
    pdf.setDrawColor(221, 232, 235);
    pdf.line(left, y + rowHeight, left + tableWidth, y + rowHeight);
    let x = left;
    columns.forEach((column, columnIndex) => {
      if (column.image) {
        const source = record[column.imageKey || "imageUrl"];
        const format = imageType(source);
        if (format) {
          try {
            pdf.addImage(source, format, x + 2, y + 1.5, Math.min(15, widths[columnIndex] - 4), Math.min(15, rowHeight - 3));
          } catch {
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(7);
            pdf.setTextColor(110, 127, 133);
            pdf.text("Image", x + 2, y + rowHeight / 2);
          }
        } else {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(7);
          pdf.setTextColor(110, 127, 133);
          pdf.text("—", x + 2, y + rowHeight / 2);
        }
      } else {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7.2);
        pdf.setTextColor(28, 51, 61);
        pdf.text(linesByColumn[columnIndex], x + 2, y + 5.5, { lineHeightFactor: 1.15 });
      }
      x += widths[columnIndex];
    });
    y += rowHeight;
  });

  const pageCount = pdf.internal.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(105, 124, 132);
    pdf.text(`Generated ${new Date().toLocaleString()} · Counter POS · Page ${page} of ${pageCount}`, left, pageHeight - 7);
  }
  pdf.save(`${safeFileName(filename)}.pdf`);
}

export function formatExchangeCurrency(value, currencySymbol = "KSh") {
  const amount = Number(value);
  return `${currencySymbol} ${Number.isFinite(amount) ? amount.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}`;
}
