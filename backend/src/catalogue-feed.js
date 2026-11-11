const columns = [
  "id", "title", "description", "availability", "condition",
  "price", "link", "image_link", "brand",
];

export const productIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export const catalogueConditions = new Set(["new", "refurbished", "used"]);

function catalogueText(value, maxLength) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > maxLength || /^[=+\-@]/u.test(text)) return "";
  return text;
}

function catalogueUrl(value) {
  if (typeof value !== "string" || value.length > 2000) return "";
  try {
    const url = new URL(value.trim());
    if (
      url.protocol !== "https:" || url.username || url.password ||
      url.href.includes("?") || url.href.includes("#") || url.port ||
      !/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname) ||
      /\.(?:localhost|local|internal|test|example|invalid)$/i.test(url.hostname)
    ) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function previewCatalogue(products, selections) {
  const productsById = new Map(products.map((product) => [product.id, product]));
  return selections.map((selection) => {
    const product = productsById.get(selection.id);
    if (!product) {
      return { id: selection.id, issues: ["This product is no longer active in this workspace."] };
    }

    const amount = Number(product.price);
    const stock = Number(product.stock_quantity);
    const row = {
      id: product.id,
      title: catalogueText(product.name, 200),
      description: catalogueText(selection.description, 9999),
      availability: product.stock_quantity == null || !Number.isFinite(stock)
        ? "" : stock > 0 ? "in stock" : "out of stock",
      condition: catalogueConditions.has(selection.condition) ? selection.condition : "",
      price: Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) + " KES" : "",
      link: catalogueUrl(selection.link),
      image_link: catalogueUrl(selection.imageLink),
      brand: catalogueText(selection.brand, 100),
    };
    const checks = {
      title: "Use a product name of 1–200 characters without a spreadsheet formula prefix.",
      description: "Enter a public description of 1–9,999 characters without a spreadsheet formula prefix.",
      availability: "Check the product's stock record.",
      condition: "Select the product condition.",
      price: "Set a positive selling price in the POS.",
      link: "Enter a public HTTPS product URL without credentials, a query or a fragment.",
      image_link: "Enter a public HTTPS image URL without credentials, a query or a fragment.",
      brand: "Enter a brand of 1–100 characters without a spreadsheet formula prefix.",
    };
    return {
      id: product.id,
      row,
      issues: Object.entries(checks).filter(([field]) => !row[field]).map(([, issue]) => issue),
    };
  });
}

export function catalogueCsv(results) {
  if (results.length === 0 || results.some(({ issues }) => issues.length)) return null;
  const quote = (value) => '"' + value.replaceAll('"', '""') + '"';
  const lines = results.map(({ row }) => columns.map((column) => quote(row[column])).join(","));
  return [columns.join(","), ...lines, ""].join("\r\n");
}
