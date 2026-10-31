function normalizeHeader(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function cellValue(value) {
  if (value instanceof Date) return value;
  if (value && typeof value === "object") {
    if (value.text) return value.text;
    if (value.result !== undefined) return value.result;
    if (Array.isArray(value.richText)) return value.richText.map((part) => part.text).join("");
  }
  return value ?? "";
}

function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      row.push(field);
      if (row.some((value) => String(value).trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  row.push(field);
  if (row.some((value) => String(value).trim() !== "")) rows.push(row);
  if (rows.length < 2) throw new Error("The file needs a header row and at least one data row.");
  const headers = rows[0].map((header) => String(header).trim());
  return rows.slice(1).map((values, index) => ({
    sourceRow: index + 2,
    values: Object.fromEntries(headers.map((header, columnIndex) => [header, values[columnIndex] ?? ""])),
  }));
}

export async function readImportFile(file) {
  if (!file) throw new Error("Choose a CSV or Excel workbook first.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose a file smaller than 10 MB.");

  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "csv") return parseCsv(await file.text());
  if (extension !== "xlsx") throw new Error("Use a .csv or .xlsx file.");

  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const worksheet = workbook.worksheets[0];
  if (!worksheet) throw new Error("The workbook does not contain a worksheet.");
  const headers = worksheet.getRow(1).values.slice(1).map((value) => String(cellValue(value)).trim());
  if (!headers.some(Boolean)) throw new Error("The first row must contain column headings.");

  const output = [];
  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;
    const values = {};
    headers.forEach((header, index) => {
      if (header) values[header] = cellValue(row.getCell(index + 1).value);
    });
    if (Object.values(values).some((value) => String(value ?? "").trim() !== "")) {
      output.push({ sourceRow: rowNumber, values });
    }
  });
  if (output.length === 0) throw new Error("The worksheet has no product rows to import.");
  return output;
}

const fieldAliases = {
  products: {
    name: ["name", "product", "product name", "item name"],
    category: ["category", "category name"],
    sku: ["sku", "product sku", "code"],
    buyPrice: ["buy price", "buying price", "purchase price", "cost", "cost price"],
    sellPrice: ["sell price", "selling price", "unit price", "price"],
    stock: ["stock", "stock quantity", "quantity", "units in stock"],
    imageUrl: ["image url", "photo url", "image", "photo"],
    description: ["description", "details"],
  },
  services: {
    name: ["name", "service", "service name"],
    description: ["description", "service description", "details"],
  },
  categories: {
    name: ["name", "category", "category name"],
    description: ["description", "details"],
  },
  customers: {
    name: ["name", "customer", "customer name", "full name"],
    phone: ["phone", "phone number", "mobile"],
    email: ["email", "email address"],
  },
  expenses: {
    date: ["date", "expense date"],
    category: ["category", "expense category"],
    description: ["description", "expense", "details"],
    amount: ["amount", "cost"],
    paymentMethod: ["payment method", "payment", "paid via"],
  },
};

export const importEntityDetails = {
  products: {
    title: "Products & stock",
    filename: "products",
    sheetName: "Products",
    columns: [
      { header: "Product name", key: "name", width: 30 },
      { header: "Category", key: "category", width: 22 },
      { header: "SKU", key: "sku", width: 20 },
      { header: "Buying price", key: "buyPrice", width: 16 },
      { header: "Selling price", key: "sellPrice", width: 16 },
      { header: "Stock quantity", key: "stock", width: 17 },
      { header: "Description", key: "description", width: 32 },
      { header: "Image URL", key: "imageUrl", width: 42 },
    ],
    sampleRow: { name: "Phone charger", category: "Accessories", sku: "", buyPrice: 650, sellPrice: 1000, stock: 18, description: "", imageUrl: "" },
  },
  services: {
    title: "Services",
    filename: "services",
    sheetName: "Services",
    columns: [
      { header: "Service name", key: "name", width: 30 },
      { header: "Description", key: "description", width: 52 },
    ],
    sampleRow: { name: "Phone screen replacement", description: "Describe what the service includes." },
  },
  categories: {
    title: "Categories",
    filename: "categories",
    sheetName: "Categories",
    columns: [
      { header: "Category name", key: "name", width: 30 },
      { header: "Description", key: "description", width: 52 },
    ],
    sampleRow: { name: "Accessories", description: "Chargers, cables and small add-ons." },
  },
  customers: {
    title: "Customers",
    filename: "customers",
    sheetName: "Customers",
    columns: [
      { header: "Customer name", key: "name", width: 28 },
      { header: "Phone number", key: "phone", width: 20 },
      { header: "Email address", key: "email", width: 34 },
    ],
    sampleRow: { name: "Jane Mwangi", phone: "+254700000000", email: "jane@example.com" },
  },
  expenses: {
    title: "Expenses",
    filename: "expenses",
    sheetName: "Expenses",
    columns: [
      { header: "Date", key: "date", width: 16 },
      { header: "Category", key: "category", width: 22 },
      { header: "Description", key: "description", width: 34 },
      { header: "Amount", key: "amount", width: 16 },
      { header: "Payment method", key: "paymentMethod", width: 20 },
    ],
    sampleRow: { date: "2026-01-01", category: "Transport", description: "Delivery of stock", amount: 1200, paymentMethod: "Cash" },
  },
};

function findValue(values, aliases) {
  const normalized = new Map(
    Object.entries(values).map(([key, value]) => [normalizeHeader(key), value]),
  );
  for (const alias of aliases) {
    const candidate = normalized.get(normalizeHeader(alias));
    if (candidate !== undefined) return candidate;
  }
  return "";
}

function cleanText(value) {
  return String(value ?? "").trim();
}

function parseNumber(value) {
  const normalized = cleanText(value).replace(/[\s,]/g, "").replace(/^[^0-9.-]+/, "");
  if (!normalized) return NaN;
  return Number(normalized);
}

function toIsoDate(value) {
  if (value instanceof Date && Number.isFinite(value.getTime())) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  const text = cleanText(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const dayFirst = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dayFirst) {
    const [, day, month, year] = dayFirst;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  const parsed = new Date(text);
  return Number.isFinite(parsed.getTime())
    ? `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`
    : "";
}

function validateRow(entity, raw) {
  const aliases = fieldAliases[entity];
  const result = Object.fromEntries(
    Object.entries(aliases).map(([key, names]) => [key, findValue(raw, names)]),
  );
  const errors = [];

  if (entity === "products") {
    result.name = cleanText(result.name);
    result.category = cleanText(result.category) || "Uncategorized";
    result.sku = cleanText(result.sku);
    result.description = cleanText(result.description);
    result.imageUrl = cleanText(result.imageUrl);
    result.buyPrice = parseNumber(result.buyPrice);
    result.sellPrice = parseNumber(result.sellPrice);
    result.stock = parseNumber(result.stock);
    if (!result.name) errors.push("Product name is required.");
    if (!Number.isFinite(result.buyPrice) || result.buyPrice < 0) errors.push("Buying price must be zero or more.");
    if (!Number.isFinite(result.sellPrice) || result.sellPrice < 0) errors.push("Selling price must be zero or more.");
    if (!Number.isInteger(result.stock) || result.stock < 0) errors.push("Stock must be a whole number zero or more.");
    if (result.imageUrl && !/^https:\/\//i.test(result.imageUrl)) {
      errors.push("Use an HTTPS image URL. Importing image data directly is not supported.");
    }
  } else if (entity === "services" || entity === "categories") {
    result.name = cleanText(result.name);
    result.description = cleanText(result.description);
    if (!result.name) errors.push(`${entity === "services" ? "Service" : "Category"} name is required.`);
  } else if (entity === "customers") {
    result.name = cleanText(result.name);
    result.phone = cleanText(result.phone);
    result.email = cleanText(result.email).toLowerCase();
    if (!result.name) errors.push("Customer name is required.");
    if (result.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) errors.push("Email address is invalid.");
  } else if (entity === "expenses") {
    result.date = toIsoDate(result.date);
    result.category = cleanText(result.category) || "General";
    result.description = cleanText(result.description);
    result.amount = parseNumber(result.amount);
    result.paymentMethod = cleanText(result.paymentMethod) || "Cash";
    if (!result.date) errors.push("A valid date is required (YYYY-MM-DD).");
    if (!result.description) errors.push("Expense description is required.");
    if (!Number.isFinite(result.amount) || result.amount <= 0) errors.push("Amount must be greater than zero.");
  }

  return { data: result, errors };
}

function duplicateKey(entity, record) {
  if (entity === "products") {
    return record.sku
      ? `sku:${record.sku.toLowerCase()}`
      : `product:${record.name.toLowerCase()}|${record.category.toLowerCase()}`;
  }
  if (entity === "services" || entity === "categories") return `name:${record.name.toLowerCase()}`;
  if (entity === "customers") return record.email ? `email:${record.email.toLowerCase()}` : record.phone ? `phone:${record.phone.replace(/\s/g, "")}` : "";
  return "";
}

export function prepareImportRows(entity, sourceRows, existingRecords = []) {
  if (!fieldAliases[entity]) throw new Error("This section does not support imports.");
  if (sourceRows.length > 500) throw new Error("Import up to 500 rows at a time.");
  const known = new Set(existingRecords.map((record) => duplicateKey(entity, record)).filter(Boolean));

  return sourceRows.map(({ sourceRow, values }) => {
    const { data, errors } = validateRow(entity, values);
    const key = errors.length ? "" : duplicateKey(entity, data);
    if (!errors.length && key && known.has(key)) {
      return { sourceRow, data, status: "duplicate", issue: "This record already exists and will be skipped." };
    }
    if (key) known.add(key);
    return errors.length
      ? { sourceRow, data, status: "invalid", issue: errors.join(" ") }
      : { sourceRow, data, status: "ready", issue: "Ready to import." };
  });
}
