import { useState } from "react";
import { initialCustomers } from "../components/customer/customer-data";
import { initialExpenses } from "../components/expenses/expense-data";
import { initialProducts } from "../components/inventory/inventory-products";
import { PosDataContext } from "./pos-data-context";

const initialBusinessSettings = {
  businessName: "Brayo Electronics",
  businessEmail: "",
  businessPhone: "",
  receiptWidth: "80mm",
  includeContact: true,
};

export function PosDataProvider({ children }) {
  const [products, setProducts] = useState(initialProducts);
  const [customers, setCustomers] = useState(initialCustomers);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [sales, setSales] = useState([]);
  const [businessSettings, setBusinessSettings] = useState(
    initialBusinessSettings,
  );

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
          .filter((item) => String(item.productId) === String(product.id))
          .reduce((total, item) => total + item.quantity, 0);

        return quantitySold
          ? {
              ...product,
              stock: Math.max(0, Number(product.stock) - quantitySold),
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
    businessSettings,
    updateBusinessSettings,
  };

  return (
    <PosDataContext.Provider value={value}>{children}</PosDataContext.Provider>
  );
}
