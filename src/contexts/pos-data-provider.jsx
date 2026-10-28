import { useState } from "react";
import { initialCustomers } from "../components/customer/customer-data";
import { initialExpenses } from "../components/expenses/expense-data";
import { initialProducts } from "../components/inventory/inventory-products";
import { initialServices } from "../components/inventory/service-data";
import { PosDataContext } from "./pos-data-context";

function createInitialCategories() {
  const names = [
    ...new Set(
      initialProducts
        .map((product) => String(product.category || "").trim())
        .filter(Boolean),
    ),
  ];

  return names.map((name, index) => ({
    id: `category-${index + 1}`,
    name,
    description: "",
  }));
}

const initialBusinessSettings = {
  businessName: "Brayo Electronics",
  businessEmail: "",
  businessPhone: "",
  receiptWidth: "80mm",
  includeContact: true,
  offering: "both",
};

export function PosDataProvider({ children }) {
  const [products, setProducts] = useState(initialProducts);
  const [services, setServices] = useState(initialServices);
  const [categories, setCategories] = useState(createInitialCategories);
  const [customers, setCustomers] = useState(initialCustomers);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [sales, setSales] = useState([]);
  const [businessSettings, setBusinessSettings] = useState(
    initialBusinessSettings,
  );
  const [quickAccess, setQuickAccess] = useState([
    "sales",
    "inventory",
    "customers",
  ]);

  function addProduct(product) {
    setProducts((current) => [...current, product]);
  }

  function updateProduct(updatedProduct) {
    setProducts((current) =>
      current.map((product) =>
        product.id === updatedProduct.id ? updatedProduct : product,
      ),
    );
  }

  function addService(service) {
    setServices((current) => [service, ...current]);
  }

  function updateService(updatedService) {
    setServices((current) =>
      current.map((service) =>
        service.id === updatedService.id ? updatedService : service,
      ),
    );
  }

  function removeService(serviceId) {
    setServices((current) =>
      current.filter((service) => service.id !== serviceId),
    );
  }
  function addCategory(category) {
    setCategories((current) => [category, ...current]);
  }

  function updateCategory(updatedCategory) {
    const currentCategory = categories.find(
      (category) => category.id === updatedCategory.id,
    );

    if (!currentCategory) return;

    setCategories((current) =>
      current.map((category) =>
        category.id === updatedCategory.id ? updatedCategory : category,
      ),
    );

    if (currentCategory.name !== updatedCategory.name) {
      setProducts((current) =>
        current.map((product) =>
          product.category === currentCategory.name
            ? { ...product, category: updatedCategory.name }
            : product,
        ),
      );
    }
  }

  function removeCategory(categoryId) {
    const category = categories.find((item) => item.id === categoryId);
    const isInUse = category
      ? products.some((product) => product.category === category.name)
      : false;

    if (!category || isInUse) return false;

    setCategories((current) =>
      current.filter((item) => item.id !== categoryId),
    );
    return true;
  }

  function removeProduct(productId) {
    setProducts((current) =>
      current.filter((product) => product.id !== productId),
    );
  }

  function addCustomer(customer) {
    setCustomers((current) => [customer, ...current]);
  }

  function updateCustomer(updatedCustomer) {
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === updatedCustomer.id ? updatedCustomer : customer,
      ),
    );
  }

  function removeCustomer(customerId) {
    setCustomers((current) =>
      current.filter((customer) => customer.id !== customerId),
    );
  }

  function addExpense(expense) {
    setExpenses((current) => [expense, ...current]);
  }

  function updateExpense(updatedExpense) {
    setExpenses((current) =>
      current.map((expense) =>
        expense.id === updatedExpense.id ? updatedExpense : expense,
      ),
    );
  }

  function removeExpense(expenseId) {
    setExpenses((current) =>
      current.filter((expense) => expense.id !== expenseId),
    );
  }

  function recordSale(sale) {
    setSales((current) => [sale, ...current]);
    setProducts((current) =>
      current.map((product) => {
        const quantitySold = sale.items
          .filter(
            (item) =>
              item.type !== "service" &&
              item.productId != null &&
              String(item.productId) === String(product.id),
          )
          .reduce((total, item) => total + Number(item.quantity || 0), 0);

        return quantitySold
          ? {
              ...product,
              stock: Math.max(0, Number(product.stock) - quantitySold),
            }
          : product;
      }),
    );
  }

  function getSaleIdentity(sale) {
    return String(sale.receiptNumber || "") + "|" + String(sale.completedAt || sale.date || "");
  }

  function deleteSale(saleToDelete) {
    const saleIdentity = getSaleIdentity(saleToDelete);
    const existingSale = sales.find(
      (sale) => getSaleIdentity(sale) === saleIdentity,
    );

    if (!existingSale) return;

    setSales((current) =>
      current.filter((sale) => getSaleIdentity(sale) !== saleIdentity),
    );

    const returnedQuantities = existingSale.items.reduce(
      (quantities, item) => {
        if (item.type === "service" || item.productId == null) return quantities;

        const productId = String(item.productId);
        quantities[productId] =
          (quantities[productId] || 0) + Number(item.quantity || 0);
        return quantities;
      },
      {},
    );

    setProducts((current) =>
      current.map((product) => {
        const quantityToReturn = returnedQuantities[String(product.id)] || 0;
        return quantityToReturn
          ? {
              ...product,
              stock: Number(product.stock || 0) + quantityToReturn,
            }
          : product;
      }),
    );
  }

  function updateBusinessSettings(changes) {
    setBusinessSettings((current) => ({ ...current, ...changes }));
  }

  const value = {
    products,
    addProduct,
    updateProduct,
    removeProduct,
    services,
    addService,
    updateService,
    removeService,
    categories,
    addCategory,
    updateCategory,
    removeCategory,
    customers,
    addCustomer,
    updateCustomer,
    removeCustomer,
    expenses,
    addExpense,
    updateExpense,
    removeExpense,
    sales,
    recordSale,
    deleteSale,
    businessSettings,
    updateBusinessSettings,
    quickAccess,
    setQuickAccess,
  };

  return (
    <PosDataContext.Provider value={value}>{children}</PosDataContext.Provider>
  );
}
