import { Router } from "express";
import { randomUUID } from "node:crypto";
import { requireAuth } from "./auth.middleware.js";
import {
  businessStatusResponse,
  findUserBusiness,
} from "./business-context.js";

const workspaceRouter = Router();
const settingsFields = new Set([
  "name",
  "contact_email",
  "phone",
  "receipt_width",
  "include_contact",
  "quick_access",
]);

function toProduct(item, categoryNames) {
  return {
    id: item.id,
    name: item.name,
    category: categoryNames.get(item.category_id) ?? "Uncategorized",
    sku: item.sku ?? "",
    buyPrice: Number(item.purchase_price ?? 0),
    sellPrice: Number(item.price ?? 0),
    stock: Number(item.stock_quantity ?? 0),
    imageUrl: item.image_url ?? "",
    description: item.description ?? "",
  };
}

function toService(item) {
  return {
    id: item.id,
    name: item.name,
    description: item.service_description ?? item.description ?? "",
  };
}

function toCustomer(customer) {
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone ?? "",
    email: customer.email ?? "",
  };
}

function toExpense(expense) {
  return {
    id: expense.id,
    date: expense.spent_at,
    category: expense.category,
    description: expense.description,
    amount: Number(expense.amount),
    paymentMethod: expense.payment_method ?? "Cash",
  };
}

function toSale(sale, saleItems, customerNames) {
  const items = saleItems.map((item) => ({
    id: item.id,
    type: item.item_type,
    productId: item.item_type === "product" ? item.item_id : null,
    serviceId: item.item_type === "service" ? item.item_id : null,
    name: item.item_name,
    description: item.item_description ?? "",
    quantity: Number(item.quantity),
    unitPrice: Number(item.unit_price),
    sellPrice: Number(item.unit_price),
    lineTotal: Number(item.line_total),
    costPrice: Number(item.unit_cost_snapshot ?? 0),
  }));

  return {
    id: sale.id,
    receiptNumber: sale.receipt_number,
    cashierId: sale.cashier_id ?? null,
    cashierName: sale.cashier_name ?? null,
    items,
    total: Number(sale.total),
    discount: Number(sale.discount ?? 0),
    serviceCheckout: sale.service_checkout ?? null,
    invoicePayments: sale.invoice_payments ?? null,
    refunds: sale.refunds ?? [],
    invoiceDueDate: sale.invoice_due_date ?? null,
    invoiceNotes: sale.invoice_notes ?? null,
    cost: sale.service_checkout?.totalCost ?? items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0),
    paymentMethod: sale.payment_method,
    mpesaCode: sale.mpesa_code ?? null,
    customerId: sale.customer_id,
    customerName: customerNames.get(sale.customer_id) ?? "Walk-in customer",
    date: new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(sale.sold_at)),
    completedAt: sale.sold_at,
    amountPaid: Number(sale.amount_paid),
    changeDue: Number(sale.change_due),
  };
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function numberValue(value, { minimum = 0, integer = false } = {}) {
  const number = Number(value);
  if (
    !Number.isFinite(number) ||
    number < minimum ||
    (integer && !Number.isInteger(number))
  ) {
    return null;
  }
  return number;
}

function isValidProductImage(value) {
  if (!value) return true;
  if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

async function findOrCreateCategory(supabase, businessId, value) {
  const name = cleanText(value, 80);
  if (!name) throw new Error("Choose or enter a product category.");

  const { data: categories, error: searchError } = await supabase
    .from("categories")
    .select("id, name")
    .eq("business_id", businessId);
  if (searchError) throw searchError;

  const match = categories?.find(
    (category) => category.name.trim().toLowerCase() === name.toLowerCase(),
  );
  if (match) return match.id;

  const { data, error } = await supabase
    .from("categories")
    .insert({ business_id: businessId, name })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

function respondWithDatabaseError(response, error, fallback) {
  const message = error?.message ?? "";
  if (
    message.includes("items_business_sku_unique") ||
    message.includes("duplicate key")
  ) {
    return response
      .status(409)
      .json({ message: "That SKU is already in use in this business." });
  }
  if (
    message.includes("permission") ||
    message.includes("row-level security")
  ) {
    return response
      .status(403)
      .json({
        message: "Your account does not have permission to make that change.",
      });
  }
  console.error(fallback, message);
  return response.status(500).json({ message: fallback });
}

async function loadWorkspaceData(supabase, business) {
  const businessId = business.id;
  const results = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("business_id", businessId)
      .order("name"),
    supabase
      .from("items")
      .select("*")
      .eq("business_id", businessId)
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("customers")
      .select("*")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false }),
    supabase
      .from("expenses")
      .select("*")
      .eq("business_id", businessId)
      .order("spent_at", { ascending: false }),
    supabase
      .from("sales")
      .select("*")
      .eq("business_id", businessId)
      .order("sold_at", { ascending: false })
      .limit(1000),
  ]);

  const [
    categoryResult,
    itemResult,
    customerResult,
    expenseResult,
    saleResult,
  ] = results;
  const failed = results.find((result) => result.error);
  if (failed) throw failed.error;

  const categories = categoryResult.data ?? [];
  const items = itemResult.data ?? [];
  const customers = customerResult.data ?? [];
  const expenses = expenseResult.data ?? [];
  const sales = saleResult.data ?? [];
  const saleIds = sales.map((sale) => sale.id);

  let saleItems = [];
  if (saleIds.length > 0) {
    const { data, error } = await supabase
      .from("sale_items")
      .select("*")
      .eq("business_id", businessId)
      .in("sale_id", saleIds);
    if (error) throw error;
    saleItems = data ?? [];
  }

  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );
  const customerNames = new Map(
    customers.map((customer) => [customer.id, customer.name]),
  );
  const saleItemsBySale = new Map();
  for (const item of saleItems) {
    const current = saleItemsBySale.get(item.sale_id) ?? [];
    current.push(item);
    saleItemsBySale.set(item.sale_id, current);
  }

  return {
    products: items
      .filter((item) => item.item_type === "product")
      .map((item) => toProduct(item, categoryNames)),
    services: items
      .filter((item) => item.item_type === "service")
      .map(toService),
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description ?? "",
    })),
    customers: customers.map(toCustomer),
    expenses: expenses.map(toExpense),
    sales: sales.map((sale) =>
      toSale(sale, saleItemsBySale.get(sale.id) ?? [], customerNames),
    ),
  };
}

async function getActiveBusiness(request, response) {
  const context = await findUserBusiness(request.supabase, request.user.id);
  if (!context) {
    response.status(409).json({
      message: "Submit a business application before using the workspace.",
      workspace: businessStatusResponse(null),
    });
    return null;
  }

  if (context.business.verification_status !== "approved") {
    response.status(403).json({
      message:
        context.business.verification_status === "rejected"
          ? "This workspace application was declined. Contact support for help."
          : "Your workspace is waiting for administrator approval.",
      workspace: businessStatusResponse(context),
    });
    return null;
  }

  return context;
}

workspaceRouter.use(requireAuth);

workspaceRouter.get("/", async (request, response) => {
  try {
    const context = await findUserBusiness(request.supabase, request.user.id);
    const status = businessStatusResponse(context);

    if (!context || context.business.verification_status !== "approved") {
      return response.json({
        ...status,
        data: null,
      });
    }

    const { business } = context;
    const [data, actions] = await Promise.all([
      loadWorkspaceData(request.supabase, business),
      request.supabase.rpc("my_pos_actions", { p_business_id: business.id }),
    ]);
    return response.json({
      ...status,
      business: { ...status.business, posActions: actions.data ?? [] },
      role: context.role,
      settings: {
        businessName: business.name,
        businessEmail: business.contact_email,
        businessPhone: business.phone,
        businessType: business.business_type,
        offering: business.business_offering,
        currencySymbol: business.currency_symbol,
        receiptFooter: business.receipt_footer,
        receiptWidth: business.receipt_width ?? "80mm",
        includeContact: business.include_contact ?? true,
        quickAccess: business.quick_access ?? [
          "sales",
          "inventory",
          "customers",
        ],
      },
      data,
    });
  } catch (error) {
    console.error("Could not load the current workspace:", error.message);
    return response
      .status(500)
      .json({ message: "We could not load your business workspace." });
  }
});

workspaceRouter.patch("/settings", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;

    const columnMap = {
      businessName: "name",
      businessEmail: "contact_email",
      businessPhone: "phone",
      receiptWidth: "receipt_width",
      includeContact: "include_contact",
      quickAccess: "quick_access",
    };
    const updates = {};
    for (const [key, value] of Object.entries(request.body ?? {})) {
      const column = columnMap[key];
      if (!column || !settingsFields.has(column)) continue;
      if (typeof value === "string")
        updates[column] = value.trim().slice(0, 500);
      else if (key === "includeContact" && typeof value === "boolean")
        updates[column] = value;
      else if (key === "quickAccess" && Array.isArray(value))
        updates[column] = value
          .filter((item) => typeof item === "string")
          .slice(0, 8);
    }

    if (Object.keys(updates).length === 0) {
      return response
        .status(400)
        .json({ message: "Choose a valid business setting to update." });
    }

    const { data, error } = await request.supabase.rpc(
      "update_business_settings",
      {
        p_business_id: context.business.id,
        p_name: updates.name ?? null,
        p_contact_email: updates.contact_email ?? null,
        p_phone: updates.phone ?? null,
        p_receipt_width: updates.receipt_width ?? null,
        p_include_contact: updates.include_contact ?? null,
        p_quick_access: updates.quick_access ?? null,
      },
    );
    if (error) throw error;
    if (!data) {
      return response.status(403).json({
        message:
          "Your account does not have permission to change business settings.",
      });
    }

    return response.json({
      settings: {
        businessName: data.name,
        businessEmail: data.contact_email,
        businessPhone: data.phone,
        receiptWidth: data.receipt_width,
        includeContact: data.include_contact,
        quickAccess: data.quick_access,
      },
    });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not save your business settings.",
    );
  }
});

workspaceRouter.post("/import/:entity", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;

    const entity = request.params.entity;
    const rows = request.body?.records;
    const supportedEntities = new Set(["products", "services", "categories", "customers", "expenses"]);
    if (!supportedEntities.has(entity)) {
      return response.status(400).json({ message: "This workspace section does not support imports." });
    }
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > 500) {
      return response.status(400).json({ message: "Import between 1 and 500 rows at a time." });
    }

    const businessId = context.business.id;
    let records = [];
    let skipped = 0;
    let importedCategories = [];

    if (entity === "categories") {
      const { data: current, error: lookupError } = await request.supabase
        .from("categories").select("id, name").eq("business_id", businessId);
      if (lookupError) throw lookupError;
      const seen = new Set((current ?? []).map((item) => item.name.trim().toLowerCase()));
      const inserts = [];
      for (const row of rows) {
        const name = cleanText(row.name, 80);
        if (!name) return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: enter a category name.` });
        const key = name.toLowerCase();
        if (seen.has(key)) { skipped += 1; continue; }
        seen.add(key);
        inserts.push({ business_id: businessId, name, description: cleanText(row.description, 300) });
      }
      if (inserts.length) {
        const { data, error } = await request.supabase.from("categories").insert(inserts).select("id, name, description");
        if (error) throw error;
        records = (data ?? []).map((item) => ({ id: item.id, name: item.name, description: item.description ?? "" }));
      }
    }

    if (entity === "services") {
      const { data: current, error: lookupError } = await request.supabase
        .from("items").select("name").eq("business_id", businessId).eq("item_type", "service").eq("is_active", true);
      if (lookupError) throw lookupError;
      const seen = new Set((current ?? []).map((item) => item.name.trim().toLowerCase()));
      const inserts = [];
      for (const row of rows) {
        const name = cleanText(row.name, 120);
        if (!name) return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: enter a service name.` });
        const key = name.toLowerCase();
        if (seen.has(key)) { skipped += 1; continue; }
        seen.add(key);
        inserts.push({
          business_id: businessId,
          category_id: null,
          item_type: "service",
          name,
          price: null,
          purchase_price: 0,
          stock_quantity: 0,
          service_description: cleanText(row.description, 1000),
        });
      }
      if (inserts.length) {
        const { data, error } = await request.supabase.from("items").insert(inserts).select("*");
        if (error) throw error;
        records = (data ?? []).map(toService);
      }
    }

    if (entity === "products") {
      const [{ data: currentCategories, error: categoryError }, { data: currentItems, error: itemError }] = await Promise.all([
        request.supabase.from("categories").select("id, name").eq("business_id", businessId),
        request.supabase.from("items").select("sku").eq("business_id", businessId),
      ]);
      if (categoryError) throw categoryError;
      if (itemError) throw itemError;
      const categoriesByName = new Map((currentCategories ?? []).map((item) => [item.name.trim().toLowerCase(), item.id]));
      const usedSkus = new Set((currentItems ?? []).map((item) => item.sku?.trim().toLowerCase()).filter(Boolean));
      const prepared = [];

      for (const row of rows) {
        const name = cleanText(row.name, 120);
        const category = cleanText(row.category, 80) || "Uncategorized";
        const buyPrice = numberValue(row.buyPrice);
        const sellPrice = numberValue(row.sellPrice);
        const stock = numberValue(row.stock, { integer: true });
        const imageUrl = cleanText(row.imageUrl, 1_500_000);
        if (!name || buyPrice === null || sellPrice === null || stock === null) {
          return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: enter a name and valid buying price, selling price and whole-number stock quantity.` });
        }
        if (!isValidProductImage(imageUrl)) {
          return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: product images must be HTTPS URLs or PNG, JPG, WEBP or GIF image data.` });
        }
        const sku = cleanText(row.sku, 80) || `PRD-${randomUUID().slice(0, 8).toUpperCase()}`;
        const skuKey = sku.toLowerCase();
        if (usedSkus.has(skuKey)) { skipped += 1; continue; }
        usedSkus.add(skuKey);
        prepared.push({ name, category, sku, buyPrice, sellPrice, stock, imageUrl, description: cleanText(row.description, 1000) });
      }

      const newCategoryNames = [...new Set(prepared.map((item) => item.category))]
        .filter((name) => !categoriesByName.has(name.trim().toLowerCase()));
      if (newCategoryNames.length) {
        const { data: createdCategories, error } = await request.supabase
          .from("categories")
          .insert(newCategoryNames.map((name) => ({ business_id: businessId, name })))
          .select("id, name");
        if (error) throw error;
        importedCategories = (createdCategories ?? []).map((item) => ({ id: item.id, name: item.name, description: item.description ?? "" }));
        for (const item of createdCategories ?? []) categoriesByName.set(item.name.trim().toLowerCase(), item.id);
      }

      const inserts = prepared.map((item) => ({
        business_id: businessId,
        category_id: categoriesByName.get(item.category.trim().toLowerCase()),
        item_type: "product",
        name: item.name,
        sku: item.sku,
        price: item.sellPrice,
        purchase_price: item.buyPrice,
        stock_quantity: item.stock,
        image_url: item.imageUrl || null,
        description: item.description,
      }));
      if (inserts.length) {
        const { data, error } = await request.supabase.from("items").insert(inserts).select("*");
        if (error) throw error;
        const categoryNames = new Map((currentCategories ?? []).map((item) => [item.id, item.name]));
        for (const [name, id] of categoriesByName) categoryNames.set(id, newCategoryNames.find((candidate) => candidate.toLowerCase() === name)?.trim() ?? currentCategories?.find((item) => item.id === id)?.name);
        records = (data ?? []).map((item) => toProduct(item, categoryNames));
      }
    }

    if (entity === "customers") {
      const { data: current, error: lookupError } = await request.supabase
        .from("customers").select("email, phone").eq("business_id", businessId);
      if (lookupError) throw lookupError;
      const seenEmails = new Set((current ?? []).map((item) => item.email?.trim().toLowerCase()).filter(Boolean));
      const seenPhones = new Set((current ?? []).map((item) => item.phone?.replace(/\s/g, "")).filter(Boolean));
      const inserts = [];
      for (const row of rows) {
        const name = cleanText(row.name, 120);
        const email = cleanText(row.email, 254).toLowerCase();
        const phone = cleanText(row.phone, 40);
        if (!name) return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: enter a customer name.` });
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: enter a valid customer email.` });
        const phoneKey = phone.replace(/\s/g, "");
        if ((email && seenEmails.has(email)) || (phoneKey && seenPhones.has(phoneKey))) { skipped += 1; continue; }
        if (email) seenEmails.add(email);
        if (phoneKey) seenPhones.add(phoneKey);
        inserts.push({ business_id: businessId, name, email, phone });
      }
      if (inserts.length) {
        const { data, error } = await request.supabase.from("customers").insert(inserts).select("*");
        if (error) throw error;
        records = (data ?? []).map(toCustomer);
      }
    }

    if (entity === "expenses") {
      const inserts = [];
      for (const row of rows) {
        const description = cleanText(row.description, 300);
        const category = cleanText(row.category, 80) || "General";
        const amount = numberValue(row.amount, { minimum: 0.01 });
        const date = cleanText(row.date, 10);
        const paymentMethod = cleanText(row.paymentMethod, 40) || "Cash";
        if (!description || amount === null || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return response.status(400).json({ message: `Row ${row._sourceRow ?? "?"}: enter a description, valid YYYY-MM-DD date and positive amount.` });
        }
        inserts.push({ business_id: businessId, description, category, amount, spent_at: date, payment_method: paymentMethod, created_by: request.user.id });
      }
      const { data, error } = await request.supabase.from("expenses").insert(inserts).select("*");
      if (error) throw error;
      records = (data ?? []).map(toExpense);
    }

    return response.status(201).json({ entity, records, categories: importedCategories, imported: records.length, skipped });
  } catch (error) {
    return respondWithDatabaseError(response, error, "We could not import these workspace records.");
  }
});

workspaceRouter.patch("/settings", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;

    const columnMap = {
      businessName: "name",
      businessEmail: "contact_email",
      businessPhone: "phone",
      receiptWidth: "receipt_width",
      includeContact: "include_contact",
      quickAccess: "quick_access",
    };
    const updates = {};
    for (const [key, value] of Object.entries(request.body ?? {})) {
      const column = columnMap[key];
      if (!column || !settingsFields.has(column)) continue;
      if (typeof value === "string") updates[column] = value.trim().slice(0, 500);
      else if (key === "includeContact" && typeof value === "boolean") updates[column] = value;
      else if (key === "quickAccess" && Array.isArray(value)) updates[column] = value.filter((item) => typeof item === "string").slice(0, 8);
    }

    if (Object.keys(updates).length === 0) {
      return response.status(400).json({ message: "Choose a valid business setting to update." });
    }

    const { data, error } = await request.supabase.rpc(
      "update_business_settings",
      {
        p_business_id: context.business.id,
        p_name: updates.name ?? null,
        p_contact_email: updates.contact_email ?? null,
        p_phone: updates.phone ?? null,
        p_receipt_width: updates.receipt_width ?? null,
        p_include_contact: updates.include_contact ?? null,
        p_quick_access: updates.quick_access ?? null,
      },
    );
    if (error) throw error;
    if (!data) {
      return response.status(403).json({
        message: "Your account does not have permission to change business settings.",
      });
    }

    return response.json({
      settings: {
        businessName: data.name,
        businessEmail: data.contact_email,
        businessPhone: data.phone,
        receiptWidth: data.receipt_width,
        includeContact: data.include_contact,
        quickAccess: data.quick_access,
      },
    });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not save your business settings.",
    );
  }
});

// Keep this endpoint read-only; record changes use the dedicated validated routes.
workspaceRouter.get("/shift-closeout/history", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { from, to, review } = request.query;
    const { data, error } = await request.supabase.rpc("list_shift_closeouts_with_review", {
      p_business_id: context.business.id,
      p_from: typeof from === "string" ? from : null,
      p_to: typeof to === "string" ? to : null,
      p_needs_review: review === "true",
    });
    if (error) throw error;
    return response.json({ closeouts: data });
  } catch (error) {
    return respondWithDatabaseError(response, error, error.message || "Could not load closeout history.");
  }
});


workspaceRouter.route("/shift-closeout/review")
  .get(handleOwnerCloseoutReview)
  .post(handleOwnerCloseoutReview);

async function handleOwnerCloseoutReview(request, response) {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const day = request.method === "POST" ? request.body?.day : null;
    if (request.method === "POST" && (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day))) {
      return response.status(400).json({ message: "Choose a closeout date." });
    }
    const { data, error } = await request.supabase.rpc("owner_closeout_review", {
      p_business_id: context.business.id,
      p_day: day,
    });
    if (error) throw error;
    return response.json(data);
  } catch (error) {
    return respondWithDatabaseError(response, error, "Could not review the closeout.");
  }
}


workspaceRouter.route("/shift-closeout")
  .get(handleShiftCloseout)
  .post(handleShiftCloseout);

async function handleShiftCloseout(request, response) {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const day = request.method === "GET" ? request.query.day : request.body?.day;
    const counts = request.method === "POST" ? request.body?.counts : null;
    if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      (request.method === "POST" && (!counts || typeof counts !== "object" || Array.isArray(counts)))) {
      return response.status(400).json({ message: "Choose a business date and enter the closeout counts." });
    }
    const { data, error } = await request.supabase.rpc("workspace_shift_closeout", {
      p_business_id: context.business.id,
      p_day: day,
      p_counts: counts,
    });
    if (error) throw error;
    return response.json(data);
  } catch (error) {
    return respondWithDatabaseError(response, error, error.message || "Could not load the shift closeout.");
  }
}


workspaceRouter.get("/stock-movements", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const before = cleanText(request.query.before, 30);
    if (before && !/^[1-9]\d{0,18}$/.test(before)) {
      return response.status(400).json({ message: "Invalid movement cursor." });
    }
    const { data, error } = await request.supabase.rpc("list_stock_movements", {
      p_business_id: context.business.id,
      p_before: before || null,
      p_search: cleanText(request.query.search, 100),
      p_kind: cleanText(request.query.kind, 20),
    });
    if (error) throw error;
    const movements = data.slice(0, 50);
    return response.json({ movements, nextBefore: data.length > 50 ? String(movements.at(-1).id) : null });
  } catch (error) {
    return respondWithDatabaseError(response, error, "Could not load stock movements.");
  }
});

workspaceRouter.get("/status", async (request, response) => {
  try {
    return response.json(
      businessStatusResponse(
        await findUserBusiness(request.supabase, request.user.id),
      ),
    );
  } catch (error) {
    console.error("Could not read workspace status:", error.message);
    return response
      .status(500)
      .json({ message: "We could not check workspace approval." });
  }
});

workspaceRouter.post("/products", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;

    const name = cleanText(request.body?.name, 120);
    const sku =
      cleanText(request.body?.sku, 80) ||
      `PRD-${randomUUID().slice(0, 8).toUpperCase()}`;
    const buyPrice = numberValue(request.body?.buyPrice);
    const sellPrice = numberValue(request.body?.sellPrice);
    const stock = numberValue(request.body?.stock, { integer: true });
    const imageUrl = cleanText(request.body?.imageUrl, 1_500_000);
    if (!name || buyPrice === null || sellPrice === null || stock === null) {
      return response
        .status(400)
        .json({
          message: "Enter a name and valid product prices and stock quantity.",
        });
    }
    if (
      imageUrl &&
      !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(imageUrl)
    ) {
      return response
        .status(400)
        .json({ message: "Choose a PNG, JPG, WEBP or GIF product image." });
    }

    const categoryId = await findOrCreateCategory(
      request.supabase,
      context.business.id,
      request.body?.category,
    );
    const { data, error } = await request.supabase
      .from("items")
      .insert({
        business_id: context.business.id,
        category_id: categoryId,
        item_type: "product",
        name,
        sku,
        price: sellPrice,
        purchase_price: buyPrice,
        stock_quantity: stock,
        image_url: imageUrl || null,
        description: cleanText(request.body?.description, 1000),
      })
      .select("*")
      .single();
    if (error) throw error;
    return response
      .status(201)
      .json({
        product: toProduct(
          data,
          new Map([[categoryId, request.body.category.trim()]]),
        ),
      });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not add this product.",
    );
  }
});

workspaceRouter.put("/products/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 120);
    const sku = cleanText(request.body?.sku, 80);
    const buyPrice = numberValue(request.body?.buyPrice);
    const sellPrice = numberValue(request.body?.sellPrice);
    const stock = numberValue(request.body?.stock, { integer: true });
    const imageUrl = cleanText(request.body?.imageUrl, 1_500_000);
    if (!name || buyPrice === null || sellPrice === null || stock === null) {
      return response
        .status(400)
        .json({
          message: "Enter a name and valid product prices and stock quantity.",
        });
    }
    if (
      imageUrl &&
      !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(imageUrl)
    ) {
      return response
        .status(400)
        .json({ message: "Choose a PNG, JPG, WEBP or GIF product image." });
    }

    const categoryId = await findOrCreateCategory(
      request.supabase,
      context.business.id,
      request.body?.category,
    );
    const { data, error } = await request.supabase
      .from("items")
      .update({
        category_id: categoryId,
        name,
        sku: sku || null,
        price: sellPrice,
        purchase_price: buyPrice,
        stock_quantity: stock,
        image_url: imageUrl || null,
        description: cleanText(request.body?.description, 1000),
      })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .eq("item_type", "product")
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return response
        .status(404)
        .json({ message: "This product could not be found." });
    return response.json({
      product: toProduct(
        data,
        new Map([[categoryId, request.body.category.trim()]]),
      ),
    });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not update this product.",
    );
  }
});

workspaceRouter.delete("/products/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { data: references, error: referenceError } = await request.supabase
      .from("sale_items")
      .select("id")
      .eq("business_id", context.business.id)
      .eq("item_id", request.params.id)
      .limit(1);
    if (referenceError) throw referenceError;

    const query = request.supabase
      .from("items")
      .update({ is_active: false })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .eq("item_type", "product");
    const { error } = await query;
    if (error) throw error;
    return response.json({
      archived: true,
      hasSalesHistory: Boolean(references?.length),
    });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not remove this product.",
    );
  }
});

workspaceRouter.post("/services", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 120);
    if (!name)
      return response.status(400).json({ message: "Enter a service name." });
    const { data, error } = await request.supabase
      .from("items")
      .insert({
        business_id: context.business.id,
        category_id: null,
        item_type: "service",
        name,
        price: null,
        purchase_price: 0,
        stock_quantity: 0,
        service_description: cleanText(request.body?.description, 1000),
      })
      .select("*")
      .single();
    if (error) throw error;
    return response.status(201).json({ service: toService(data) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not add this service.",
    );
  }
});

workspaceRouter.put("/services/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 120);
    if (!name)
      return response.status(400).json({ message: "Enter a service name." });
    const { data, error } = await request.supabase
      .from("items")
      .update({
        name,
        service_description: cleanText(request.body?.description, 1000),
      })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .eq("item_type", "service")
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return response
        .status(404)
        .json({ message: "This service could not be found." });
    return response.json({ service: toService(data) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not update this service.",
    );
  }
});

workspaceRouter.delete("/services/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { error } = await request.supabase
      .from("items")
      .update({ is_active: false })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .eq("item_type", "service");
    if (error) throw error;
    return response.json({ archived: true });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not remove this service.",
    );
  }
});

workspaceRouter.post("/categories", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 80);
    if (!name)
      return response.status(400).json({ message: "Enter a category name." });
    const { data, error } = await request.supabase
      .from("categories")
      .insert({
        business_id: context.business.id,
        name,
        description: cleanText(request.body?.description, 300),
      })
      .select("*")
      .single();
    if (error) throw error;
    return response
      .status(201)
      .json({
        category: {
          id: data.id,
          name: data.name,
          description: data.description ?? "",
        },
      });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not add this category.",
    );
  }
});

workspaceRouter.put("/categories/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 80);
    if (!name)
      return response.status(400).json({ message: "Enter a category name." });
    const { data, error } = await request.supabase
      .from("categories")
      .update({ name, description: cleanText(request.body?.description, 300) })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return response
        .status(404)
        .json({ message: "This category could not be found." });
    return response.json({
      category: {
        id: data.id,
        name: data.name,
        description: data.description ?? "",
      },
    });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not update this category.",
    );
  }
});

workspaceRouter.delete("/categories/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { data: assignedItems, error: lookupError } = await request.supabase
      .from("items")
      .select("id")
      .eq("business_id", context.business.id)
      .eq("category_id", request.params.id)
      .limit(1);
    if (lookupError) throw lookupError;
    if (assignedItems?.length)
      return response
        .status(409)
        .json({
          message:
            "Move the products assigned to this category before deleting it.",
        });
    const { error } = await request.supabase
      .from("categories")
      .delete()
      .eq("business_id", context.business.id)
      .eq("id", request.params.id);
    if (error) throw error;
    return response.status(204).end();
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not delete this category.",
    );
  }
});

workspaceRouter.post("/customers", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 120);
    const email = cleanText(request.body?.email, 254).toLowerCase();
    const phone = cleanText(request.body?.phone, 40);
    if (!name)
      return response
        .status(400)
        .json({ message: "Enter the customer's name." });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return response
        .status(400)
        .json({ message: "Enter a valid customer email address." });
    const { data, error } = await request.supabase
      .from("customers")
      .insert({ business_id: context.business.id, name, email, phone })
      .select("*")
      .single();
    if (error) throw error;
    return response.status(201).json({ customer: toCustomer(data) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not add this customer.",
    );
  }
});

workspaceRouter.put("/customers/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const name = cleanText(request.body?.name, 120);
    const email = cleanText(request.body?.email, 254).toLowerCase();
    const phone = cleanText(request.body?.phone, 40);
    if (!name)
      return response
        .status(400)
        .json({ message: "Enter the customer's name." });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return response
        .status(400)
        .json({ message: "Enter a valid customer email address." });
    const { data, error } = await request.supabase
      .from("customers")
      .update({ name, email, phone })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return response
        .status(404)
        .json({ message: "This customer could not be found." });
    return response.json({ customer: toCustomer(data) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not update this customer.",
    );
  }
});

workspaceRouter.delete("/customers/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { error } = await request.supabase
      .from("customers")
      .delete()
      .eq("business_id", context.business.id)
      .eq("id", request.params.id);
    if (error) throw error;
    return response.status(204).end();
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not delete this customer.",
    );
  }
});

workspaceRouter.post("/expenses", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const description = cleanText(request.body?.description, 300);
    const category = cleanText(request.body?.category, 80) || "General";
    const amount = numberValue(request.body?.amount, { minimum: 0.01 });
    const date = cleanText(request.body?.date, 10);
    const paymentMethod = cleanText(request.body?.paymentMethod, 40) || "Cash";
    if (!description || amount === null || !/^\d{4}-\d{2}-\d{2}$/.test(date))
      return response
        .status(400)
        .json({
          message: "Enter a description, valid date and positive amount.",
        });
    const { data, error } = await request.supabase
      .from("expenses")
      .insert({
        business_id: context.business.id,
        description,
        category,
        amount,
        spent_at: date,
        payment_method: paymentMethod,
        created_by: request.user.id,
      })
      .select("*")
      .single();
    if (error) throw error;
    return response.status(201).json({ expense: toExpense(data) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not add this expense.",
    );
  }
});

workspaceRouter.put("/expenses/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const description = cleanText(request.body?.description, 300);
    const category = cleanText(request.body?.category, 80) || "General";
    const amount = numberValue(request.body?.amount, { minimum: 0.01 });
    const date = cleanText(request.body?.date, 10);
    const paymentMethod = cleanText(request.body?.paymentMethod, 40) || "Cash";
    if (!description || amount === null || !/^\d{4}-\d{2}-\d{2}$/.test(date))
      return response
        .status(400)
        .json({
          message: "Enter a description, valid date and positive amount.",
        });
    const { data, error } = await request.supabase
      .from("expenses")
      .update({
        description,
        category,
        amount,
        spent_at: date,
        payment_method: paymentMethod,
      })
      .eq("business_id", context.business.id)
      .eq("id", request.params.id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return response
        .status(404)
        .json({ message: "This expense could not be found." });
    return response.json({ expense: toExpense(data) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not update this expense.",
    );
  }
});

workspaceRouter.delete("/expenses/:id", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { error } = await request.supabase
      .from("expenses")
      .delete()
      .eq("business_id", context.business.id)
      .eq("id", request.params.id);
    if (error) throw error;
    return response.status(204).end();
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      "We could not delete this expense.",
    );
  }
});

workspaceRouter.post("/sales", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;

    const advanced = request.body?.serviceCheckout;
    const offline = request.body?.offline === true;
    const items = Array.isArray(request.body?.items) ? request.body.items : [];
    if (!advanced && (items.length === 0 || items.length > 100)) {
      return response
        .status(400)
        .json({ message: "Add at least one item to the sale." });
    }
    const rpcItems = items.map((item) => ({
      item_id: cleanText(item.productId ?? item.serviceId, 80),
      quantity: numberValue(item.quantity, { minimum: 1 }),
      unit_price: numberValue(item.unitPrice),
      description: cleanText(item.description, 1000),
    }));
    if (
      rpcItems.some(
        (item) =>
          !item.item_id || item.quantity === null || item.unit_price === null,
      )
    ) {
      return response
        .status(400)
        .json({ message: "Check each sale item, quantity and price." });
    }

    const subtotal = Number(rpcItems.reduce(
      (total, item) => total + Number((item.quantity * item.unit_price).toFixed(2)),
      0,
    ).toFixed(2));
    const customerId = cleanText(request.body?.customerId, 80) || null;
    const paymentMethod = cleanText(request.body?.paymentMethod, 40);
    const cashierName =
      cleanText(
        request.user.user_metadata?.full_name ||
          request.user.email?.split("@")[0],
        120,
      ) || "Workspace user";
    if (!advanced && !paymentMethod)
      return response.status(400).json({ message: "Choose a payment method." });

    const discount = advanced ? 0 : numberValue(request.body?.discount ?? 0);
    if (discount === null || discount > subtotal || Number(discount.toFixed(2)) !== discount) {
      return response.status(400).json({ message: "Enter a valid discount within the cart subtotal." });
    }
    const saleTotal = Number((subtotal - discount).toFixed(2));
    const amountPaid = !advanced && request.body?.amountPaid != null
      ? numberValue(request.body.amountPaid)
      : saleTotal;
    if (!advanced && (amountPaid === null || (amountPaid < saleTotal && !customerId) ||
      (amountPaid > saleTotal && paymentMethod.toLowerCase() !== "cash") || amountPaid > 9999999999.99 ||
      Number(amountPaid.toFixed(2)) !== amountPaid)) {
      return response.status(400).json({ message: "Check the payment amount. Select a customer if there is a balance, and use cash for change." });
    }

    const mpesaCode = paymentMethod.toLowerCase() === "mpesa" ? cleanText(request.body?.mpesaCode, 33).toUpperCase() : "";
    if (!advanced && mpesaCode && !/^[A-Z0-9]{1,32}$/.test(mpesaCode)) {
      return response.status(400).json({ message: "Enter an M-Pesa transaction code using letters and numbers only." });
    }

    let saleId;
    let receiptNumber = cleanText(request.body?.receiptNumber, 32);
    if (advanced) {
      const { data, error } = await request.supabase.rpc("complete_service_checkout", {
        p_business_id: context.business.id,
        p_request_id: request.body.requestId,
        p_cashier_name: cashierName,
        p_checkout: advanced,
      });
      if (error) throw error;
      saleId = data;
    }
    if (!advanced && offline) {
      if (paymentMethod !== "cash") {
        return response.status(400).json({ message: "Only cash sales can sync from the offline queue." });
      }
      const { data, error } = await request.supabase.rpc("sync_offline_product_sale", {
        p_business_id: context.business.id,
        p_request_id: request.body.requestId,
        p_cashier_name: cashierName,
        p_amount_paid: amountPaid,
        p_items: rpcItems,
        p_discount: discount,
        p_customer_id: customerId,
        p_expected_total: request.body.total,
      });
      if (error) throw error;
      saleId = data;
    }
    for (let attempt = 0; !advanced && !offline && attempt < 4; attempt += 1) {
      if (!receiptNumber || attempt > 0) {
        receiptNumber = `R-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`;
      }
      const { data, error } = await request.supabase.rpc("complete_sale", {
        p_business_id: context.business.id,
        p_receipt_number: receiptNumber,
        p_cashier_name: cashierName,
        p_payment_method: paymentMethod,
        p_amount_paid: amountPaid,
        p_items: rpcItems,
        p_discount: discount,
        p_mpesa_code: mpesaCode || null,
        p_customer_id: customerId,
      });
      if (!error) {
        saleId = data;
        break;
      }
      if (!String(error.message).toLowerCase().includes("duplicate key"))
        throw error;
    }
    if (!saleId)
      return response
        .status(409)
        .json({
          message:
            "We could not create a unique receipt number. Please try again.",
        });

    const [
      { data: sale, error: saleError },
      { data: saleItems, error: itemsError },
    ] = await Promise.all([
      request.supabase
        .from("sales")
        .select("*")
        .eq("business_id", context.business.id)
        .eq("id", saleId)
        .single(),
      request.supabase
        .from("sale_items")
        .select("*")
        .eq("business_id", context.business.id)
        .eq("sale_id", saleId),
    ]);
    if (saleError) throw saleError;
    if (itemsError) throw itemsError;
    const customerNames = new Map();
    if (sale.customer_id) {
      const { data: customer, error: customerError } = await request.supabase
        .from("customers")
        .select("id, name")
        .eq("business_id", context.business.id)
        .eq("id", sale.customer_id)
        .maybeSingle();
      if (customerError) throw customerError;
      if (customer) customerNames.set(customer.id, customer.name);
    }
    return response
      .status(201)
      .json({ sale: toSale(sale, saleItems ?? [], customerNames) });
  } catch (error) {
    return respondWithDatabaseError(
      response,
      error,
      error?.message || "We could not complete this sale.",
    );
  }
});

workspaceRouter.patch("/sales/:id/invoice-terms", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { dueDate, notes } = request.body ?? {};
    const { data, error } = await request.supabase.rpc("update_invoice_terms", {
      p_business_id: context.business.id,
      p_sale_id: request.params.id,
      p_due_date: dueDate || null,
      p_notes: notes ?? "",
    });
    if (error) throw error;
    return response.json(data);
  } catch (error) {
    return respondWithDatabaseError(response, error, error?.message || "The invoice terms could not be saved.");
  }
});

workspaceRouter.patch("/sales/:id/service-checkout", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { requestId, payment, method, complete } = request.body ?? {};
    const { data, error } = await request.supabase.rpc("update_service_checkout", {
      p_business_id: context.business.id,
      p_sale_id: request.params.id,
      p_request_id: requestId,
      p_payment: payment,
      p_method: method,
      p_complete: complete,
    });
    if (error) throw error;
    return response.json(data);
  } catch (error) {
    return respondWithDatabaseError(response, error, error?.message || "The service update failed.");
  }
});


workspaceRouter.post("/sales/:id/refunds", async (request, response) => {
  try {
    const context = await getActiveBusiness(request, response);
    if (!context) return;
    const { requestId, lines, method, reason, voidSale } = request.body ?? {};
    const { data, error } = await request.supabase.rpc("record_sale_refund", {
      p_business_id: context.business.id,
      p_sale_id: request.params.id,
      p_request_id: requestId,
      p_lines: lines,
      p_method: method,
      p_reason: reason,
      p_void: voidSale,
    });
    if (error) throw error;
    return response.json({ refunds: data });
  } catch (error) {
    return respondWithDatabaseError(response, error, error?.message || "The return could not be recorded.");
  }
});

export {
  getActiveBusiness,
  loadWorkspaceData,
  toCustomer,
  toExpense,
  toProduct,
  toService,
  toSale,
};
export default workspaceRouter;
