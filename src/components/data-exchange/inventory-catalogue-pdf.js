import { formatExchangeCurrency } from "./file-exchange";

const cardsPerPage = 9;

function wrap(pdf, value, width, maxLines) {
  const lines = pdf.splitTextToSize(value, width);
  if (lines.length <= maxLines) return lines;
  const visible = lines.slice(0, maxLines);
  let last = visible[maxLines - 1];
  while (last && pdf.getTextWidth(last + "...") > width) last = last.slice(0, -1);
  visible[maxLines - 1] = last.trimEnd() + "...";
  return visible;
}

function loadPhoto(url) {
  if (!url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => resolve(null), 5000);
    image.crossOrigin = "anonymous";
    image.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    image.onload = () => {
      clearTimeout(timer);
      try {
        const scale = Math.min(1, 520 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve({
          data: canvas.toDataURL("image/jpeg", 0.82),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    image.src = url;
  });
}

function drawCard(pdf, product, image, index, x, y, currencySymbol, blankPrices) {
  pdf.setDrawColor("#d4e1ed");
  pdf.roundedRect(x, y, 59, 73, 3, 3, "S");
  pdf.setFillColor("#edf4fa");
  pdf.roundedRect(x + 3, y + 3, 53, 39, 2, 2, "F");

  if (image) {
    const scale = Math.min(51 / image.width, 37 / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    pdf.addImage(image.data, "JPEG", x + (59 - width) / 2, y + 22.5 - height / 2, width, height);
  } else {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor("#536982");
    pdf.text("Photo unavailable", x + 29.5, y + 23, { align: "center" });
  }

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor("#102944");
  pdf.text(wrap(pdf, product.name || "Unnamed product", 51, 3), x + 4, y + 48);

  pdf.setFontSize(9);
  pdf.setTextColor("#175f92");
  if (blankPrices) {
    const currency = wrap(pdf, currencySymbol, 13, 1)[0];
    pdf.text(currency, x + 4, y + 68);
    const field = new pdf.AcroFormTextField();
    field.fieldName = "selling_price_" + index;
    field.Rect = [x + 19, y + 63, 36, 7];
    field.fontSize = 9;
    pdf.roundedRect(x + 19, y + 63, 36, 7, 1, 1, "S");
    pdf.addField(field);
  } else {
    pdf.text(wrap(pdf, formatExchangeCurrency(product.sellPrice, currencySymbol), 51, 1), x + 4, y + 68);
  }
}

export async function createInventoryCataloguePdf({
  records,
  businessName,
  currencySymbol,
  blankPrices = false,
}) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ format: "a4", unit: "mm", compress: true });
  const name = businessName?.trim() || "Counter POS";
  pdf.setProperties({ title: name + " Product Catalogue" });
  const categories = new Map();
  for (const product of records) {
    const category = product.category?.trim() || "Uncategorized";
    if (!categories.has(category)) categories.set(category, []);
    categories.get(category).push(product);
  }
  const groups = [...categories].sort(([a], [b]) => a.localeCompare(b));
  const categoriesPerPage = 26;
  const indexPages = Math.max(1, Math.ceil(groups.length / categoriesPerPage));
  let nextPage = indexPages + 1;
  for (let page = 0; page < indexPages; page += 1) {
    if (page) pdf.addPage();
    pdf.setFillColor("#102944");
    pdf.rect(0, 0, 210, 62, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor("#add6ef");
    pdf.setFontSize(12);
    pdf.text(wrap(pdf, name, 182, 2), 12, 16);
    pdf.setTextColor("#ffffff");
    pdf.setFontSize(30);
    pdf.text("Product Catalogue", 12, 39);
    pdf.setFontSize(10);
    pdf.text(records.length + (records.length === 1 ? " product" : " products"), 12, 52);
    pdf.setTextColor("#102944");
    pdf.setFontSize(17);
    pdf.text("Browse by category", 12, 76);
    if (!groups.length) {
      pdf.setFontSize(10);
      pdf.text("There are no products to export.", 12, 90);
    }

    const start = page * categoriesPerPage;
    groups.slice(start, start + categoriesPerPage).forEach(([category, products], index) => {
      const x = 12 + (index % 2) * 94;
      const y = 83 + Math.floor(index / 2) * 14;
      pdf.setFillColor("#edf4fa");
      pdf.roundedRect(x, y, 92, 11, 2, 2, "F");
      pdf.setFontSize(9);
      pdf.text(wrap(pdf, category, 67, 1), x + 3, y + 7);
      pdf.text(String(nextPage), x + 88, y + 7, { align: "right" });
      pdf.link(x, y, 92, 11, { pageNumber: nextPage });
      nextPage += Math.ceil(products.length / cardsPerPage);
    });
  }

  let productIndex = 0;
  for (const [category, products] of groups) {
    for (let start = 0; start < products.length; start += cardsPerPage) {
      const batch = products.slice(start, start + cardsPerPage);
      const images = await Promise.all(batch.map((product) => loadPhoto(product.imageUrl)));
      pdf.addPage();
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor("#175f92");
      pdf.setFontSize(9);
      pdf.text(wrap(pdf, name, 186, 1), 12, 14);
      pdf.setTextColor("#102944");
      pdf.setFontSize(22);
      pdf.text(wrap(pdf, category, 186, 2), 12, 24);
      batch.forEach((product, index) => {
        productIndex += 1;
        drawCard(
          pdf, product, images[index], productIndex,
          12 + (index % 3) * 63.5,
          42 + Math.floor(index / 3) * 77,
          currencySymbol, blankPrices,
        );
      });
    }
  }

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setDrawColor("#d4e1ed");
    pdf.line(12, 282, 198, 282);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor("#536982");
    pdf.text("Product Catalogue", 12, 288);
    pdf.text(page + " / " + pageCount, 198, 288, { align: "right" });
  }
  return pdf;
}
