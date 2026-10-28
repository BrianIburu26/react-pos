import { useState } from "react";
import CustomerDeleteDialog from "./customer-delete-dialog";
import CustomerDialog from "./customer-dialog";
import CustomerTable from "./customer-table";
import CustomerToolbar from "./customer-toolbar";
import usePosData from "../../contexts/use-pos-data";

function Customer() {
  const { customers, addCustomer, updateCustomer, removeCustomer } =
    usePosData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  function closeCustomerDialog() {
    setIsFormOpen(false);
    setCustomerToEdit(null);
  }

  function handleAddCustomer(customer) {
    addCustomer(customer);
    closeCustomerDialog();
  }

  function handleRequestEdit(customer) {
    setCustomerToEdit(customer);
    setIsFormOpen(true);
  }

  function handleUpdateCustomer(customer) {
    updateCustomer(customer);
    closeCustomerDialog();
  }

  function handleRequestDelete(customer) {
    closeCustomerDialog();
    setCustomerToDelete(customer);
  }

  function handleConfirmDelete() {
    if (!customerToDelete) return;
    removeCustomer(customerToDelete.id);
    setCustomerToDelete(null);
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredCustomers = customers.filter((customer) => {
    const details =
      `${customer.name} ${customer.phone} ${customer.email}`.toLowerCase();
    return details.includes(normalizedSearch);
  });

  return (
    <section className="dashboard-panel customers-panel">
      <CustomerToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onAddCustomer={() => {
          setCustomerToEdit(null);
          setIsFormOpen(true);
        }}
      />

      <CustomerTable
        customers={filteredCustomers}
        searchTerm={searchTerm}
        onEdit={handleRequestEdit}
        onDelete={handleRequestDelete}
      />

      {isFormOpen && (
        <CustomerDialog
          customer={customerToEdit}
          onClose={closeCustomerDialog}
          onAddCustomer={handleAddCustomer}
          onUpdateCustomer={handleUpdateCustomer}
        />
      )}

      {customerToDelete && (
        <CustomerDeleteDialog
          customer={customerToDelete}
          onCancel={() => setCustomerToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default Customer;
