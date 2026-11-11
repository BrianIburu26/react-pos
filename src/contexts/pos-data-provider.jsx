import { useCallback, useEffect, useState } from "react";
import { PosDataContext } from "./pos-data-context";
import { useAuth } from "../auth/auth-context.js";
import requestWorkspaceApi from "../api/workspace.js";

const emptyBusinessSettings = {
  businessName: "Counter POS",
  businessEmail: "",
  businessPhone: "",
  businessType: "",
  receiptWidth: "80mm",
  includeContact: true,
  offering: "both",
  currencySymbol: "KSh",
  receiptFooter: "Thank you for shopping with us!",
};

export function PosDataProvider({ children }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [sales, setSales] = useState([]);
  const [businessSettings, setBusinessSettings] = useState(emptyBusinessSettings);
  const [quickAccess, setQuickAccessState] = useState([
    "sales",
    "inventory",
    "customers",
  ]);
  const [workspaceStatus, setWorkspaceStatus] = useState(
    user ? "loading" : "not_started",
  );
  const [workspaceBusiness, setWorkspaceBusiness] = useState(null);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(Boolean(user));
  const [dataError, setDataError] = useState("");

  const applyWorkspace = useCallback((workspace) => {
    setWorkspaceStatus(workspace.status ?? "not_started");
    setWorkspaceBusiness(workspace.business ?? null);

    if (workspace.data) {
      setProducts(workspace.data.products ?? []);
      setServices(workspace.data.services ?? []);
      setCategories(workspace.data.categories ?? []);
      setCustomers(workspace.data.customers ?? []);
      setExpenses(workspace.data.expenses ?? []);
      setSales(workspace.data.sales ?? []);
      setBusinessSettings({ ...emptyBusinessSettings, ...workspace.settings });
      setQuickAccessState(
        workspace.settings?.quickAccess ?? ["sales", "inventory", "customers"],
      );
      return;
    }

    setProducts([]);
    setServices([]);
    setCategories([]);
    setCustomers([]);
    setExpenses([]);
    setSales([]);
    if (workspace.business?.name) {
      setBusinessSettings((current) => ({
        ...current,
        businessName: workspace.business.name,
      }));
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (!user) return null;

    setIsWorkspaceLoading(true);
    setDataError("");
    try {
      const workspace = await requestWorkspaceApi("");
      applyWorkspace(workspace);
      return workspace;
    } catch (error) {
      setWorkspaceStatus("unavailable");
      setDataError(error.message || "We could not load the workspace data.");
      return null;
    } finally {
      setIsWorkspaceLoading(false);
    }
  }, [applyWorkspace, user]);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) return;
    let isCurrent = true;

    async function loadWorkspaceForUser() {
      try {
        const workspace = await requestWorkspaceApi("");
        if (!isCurrent) return;
        applyWorkspace(workspace);
        setDataError("");
      } catch (error) {
        if (!isCurrent) return;
        setWorkspaceStatus("unavailable");
        setDataError(error.message || "We could not load the workspace data.");
      } finally {
        if (isCurrent) setIsWorkspaceLoading(false);
      }
    }

    void loadWorkspaceForUser();
    return () => {
      isCurrent = false;
    };
  }, [applyWorkspace, isAuthLoading, user]);

  async function runDataRequest(path, options, fallbackMessage) {
    setDataError("");
    try {
      return await requestWorkspaceApi(path, options);
    } catch (error) {
      setDataError(error.message || fallbackMessage);
      return null;
    }
  }

  async function addProduct(product) {
    const result = await runDataRequest("/products", { method: "POST", body: product }, "We could not add this product.");
    if (!result) return null;
    setProducts((current) => [result.product, ...current]);
    return result.product;
  }

  async function updateProduct(product) {
    const result = await runDataRequest(`/products/${encodeURIComponent(product.id)}`, { method: "PUT", body: product }, "We could not update this product.");
    if (!result) return null;
    setProducts((current) => current.map((item) => item.id === result.product.id ? result.product : item));
    return result.product;
  }

  async function removeProduct(productId) {
    const result = await runDataRequest(`/products/${encodeURIComponent(productId)}`, { method: "DELETE" }, "We could not remove this product.");
    if (!result) return false;
    setProducts((current) => current.filter((product) => product.id !== productId));
    return true;
  }

  async function addService(service) {
    const result = await runDataRequest("/services", { method: "POST", body: service }, "We could not add this service.");
    if (!result) return null;
    setServices((current) => [result.service, ...current]);
    return result.service;
  }

  async function updateService(service) {
    const result = await runDataRequest(`/services/${encodeURIComponent(service.id)}`, { method: "PUT", body: service }, "We could not update this service.");
    if (!result) return null;
    setServices((current) => current.map((item) => item.id === result.service.id ? result.service : item));
    return result.service;
  }

  async function removeService(serviceId) {
    const result = await runDataRequest(`/services/${encodeURIComponent(serviceId)}`, { method: "DELETE" }, "We could not remove this service.");
    if (!result) return false;
    setServices((current) => current.filter((service) => service.id !== serviceId));
    return true;
  }

  async function addCategory(category) {
    const result = await runDataRequest("/categories", { method: "POST", body: category }, "We could not add this category.");
    if (!result) return null;
    setCategories((current) => [result.category, ...current]);
    return result.category;
  }

  async function updateCategory(category) {
    const result = await runDataRequest(`/categories/${encodeURIComponent(category.id)}`, { method: "PUT", body: category }, "We could not update this category.");
    if (!result) return null;
    const savedCategory = result.category;
    setCategories((current) => current.map((item) => item.id === savedCategory.id ? savedCategory : item));
    setProducts((current) => current.map((product) => product.category === category.name ? { ...product, category: savedCategory.name } : product));
    return savedCategory;
  }

  async function removeCategory(categoryId) {
    const category = categories.find((item) => item.id === categoryId);
    if (!category || products.some((product) => product.category === category.name)) return false;
    const result = await runDataRequest(`/categories/${encodeURIComponent(categoryId)}`, { method: "DELETE" }, "We could not delete this category.");
    if (!result) return false;
    setCategories((current) => current.filter((item) => item.id !== categoryId));
    return true;
  }

  async function addCustomer(customer) {
    const result = await runDataRequest("/customers", { method: "POST", body: customer }, "We could not add this customer.");
    if (!result) return null;
    setCustomers((current) => [result.customer, ...current]);
    return result.customer;
  }

  async function updateCustomer(customer) {
    const result = await runDataRequest(`/customers/${encodeURIComponent(customer.id)}`, { method: "PUT", body: customer }, "We could not update this customer.");
    if (!result) return null;
    setCustomers((current) => current.map((item) => item.id === result.customer.id ? result.customer : item));
    return result.customer;
  }

  async function removeCustomer(customerId) {
    const result = await runDataRequest(`/customers/${encodeURIComponent(customerId)}`, { method: "DELETE" }, "We could not delete this customer.");
    if (!result) return false;
    setCustomers((current) => current.filter((customer) => customer.id !== customerId));
    return true;
  }

  async function addExpense(expense) {
    const result = await runDataRequest("/expenses", { method: "POST", body: expense }, "We could not add this expense.");
    if (!result) return null;
    setExpenses((current) => [result.expense, ...current]);
    return result.expense;
  }

  async function updateExpense(expense) {
    const result = await runDataRequest(`/expenses/${encodeURIComponent(expense.id)}`, { method: "PUT", body: expense }, "We could not update this expense.");
    if (!result) return null;
    setExpenses((current) => current.map((item) => item.id === result.expense.id ? result.expense : item));
    return result.expense;
  }

  async function removeExpense(expenseId) {
    const result = await runDataRequest(`/expenses/${encodeURIComponent(expenseId)}`, { method: "DELETE" }, "We could not delete this expense.");
    if (!result) return false;
    setExpenses((current) => current.filter((expense) => expense.id !== expenseId));
    return true;
  }

  async function importWorkspaceRecords(entity, records) {
    const result = await runDataRequest(
      `/import/${encodeURIComponent(entity)}`,
      { method: "POST", body: { records } },
      "We could not import these records.",
    );
    if (!result) return null;

    if (entity === "products") {
      setProducts((current) => [...result.records, ...current]);
      if (result.categories?.length) {
        setCategories((current) => [...result.categories, ...current]);
      }
    } else if (entity === "services") {
      setServices((current) => [...result.records, ...current]);
    } else if (entity === "categories") {
      setCategories((current) => [...result.records, ...current]);
    } else if (entity === "customers") {
      setCustomers((current) => [...result.records, ...current]);
    } else if (entity === "expenses") {
      setExpenses((current) => [...result.records, ...current]);
    }

    return result;
  }

  async function recordSale(sale) {
    const options = { method: "POST", body: sale };
    const result = sale.offline ? await requestWorkspaceApi("/sales", options)
      : await runDataRequest("/sales", options, "We could not complete this sale.");
    if (!result) return null;
    if (sale.serviceCheckout || sale.offline) {
      setSales((current) => [result.sale, ...current.filter((item) => item.id !== result.sale.id)]);
      if (result.sale.items.some((item) => item.type === "product")) {
        // Read stock from the server because the saved sale may be a retry.
        void requestWorkspaceApi("").then((workspace) => {
          if (workspace.data?.products) {
            setProducts((current) => current === products ? workspace.data.products : current);
          }
        }).catch(() => {
          setDataError("The sale was saved. Inventory could not be refreshed.");
        });
      }
      return result.sale;
    }
    setSales((current) => [result.sale, ...current]);
    const soldQuantities = result.sale.items.reduce((quantities, item) => {
      if (item.type === "product" && item.productId) {
        const key = String(item.productId);
        quantities[key] = (quantities[key] ?? 0) + Number(item.quantity || 0);
      }
      return quantities;
    }, {});
    setProducts((current) => current.map((product) => {
      const quantity = soldQuantities[String(product.id)] ?? 0;
      return quantity ? { ...product, stock: Math.max(0, Number(product.stock) - quantity) } : product;
    }));
    return result.sale;
  }

  async function updateInvoiceTerms(saleId, terms) {
    const result = await runDataRequest(
      `/sales/${encodeURIComponent(saleId)}/invoice-terms`,
      { method: "PATCH", body: terms },
      "We could not save the invoice terms.",
    );
    if (!result) return false;
    setSales((current) => current.map((sale) => sale.id === saleId ? { ...sale, ...result } : sale));
    return true;
  }

  async function updateServiceCheckout(saleId, update) {
    const result = await runDataRequest(
      `/sales/${encodeURIComponent(saleId)}/service-checkout`,
      { method: "PATCH", body: update },
      "We could not update the service checkout.",
    );
    if (!result) return null;
    setSales((current) => current.map((sale) => sale.id === saleId ? { ...sale, ...result } : sale));
    return result;
  }

  async function recordRefund(saleId, refund) {
    const result = await runDataRequest(
      `/sales/${encodeURIComponent(saleId)}/refunds`,
      { method: "POST", body: refund },
      "We could not record the return.",
    );
    if (!result) return null;
    setSales((current) => current.map((sale) => sale.id === saleId ? { ...sale, refunds: result.refunds } : sale));
    if (refund.lines.some((line) => line.restock)) {
      void requestWorkspaceApi("").then((workspace) => {
        if (workspace.data?.products) setProducts((current) => current === products ? workspace.data.products : current);
      }).catch(() => setDataError("The return was saved. Inventory could not be refreshed."));
    }
    return result.refunds;
  }

  async function updateBusinessSettings(changes) {
    setBusinessSettings((current) => ({ ...current, ...changes }));
    if (workspaceStatus !== "approved") return true;
    const result = await runDataRequest("/settings", { method: "PATCH", body: changes }, "We could not save the business settings.");
    if (result?.settings) setBusinessSettings((current) => ({ ...current, ...result.settings }));
    return Boolean(result);
  }

  function setQuickAccess(value) {
    const nextValue = typeof value === "function" ? value(quickAccess) : value;
    setQuickAccessState(nextValue);
    if (workspaceStatus === "approved") {
      void runDataRequest("/settings", { method: "PATCH", body: { quickAccess: nextValue } }, "We could not save shortcuts.");
    }
  }

  function dismissDataError() {
    setDataError("");
  }

  const value = {
    products, addProduct, updateProduct, removeProduct,
    services, addService, updateService, removeService,
    categories, addCategory, updateCategory, removeCategory,
    customers, addCustomer, updateCustomer, removeCustomer,
    expenses, addExpense, updateExpense, removeExpense,
    importWorkspaceRecords,
    sales, recordSale, updateInvoiceTerms, updateServiceCheckout, recordRefund,
    businessSettings, updateBusinessSettings,
    quickAccess, setQuickAccess,
    workspaceStatus, workspaceBusiness, isWorkspaceLoading, refreshWorkspace,
    dataError, dismissDataError,
  };

  return <PosDataContext.Provider value={value}>{children}</PosDataContext.Provider>;
}
