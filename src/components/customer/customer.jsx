import { useState } from "react";
import CustomerDeleteDialog from "./customer-delete-dialog";
import CustomerDialog from "./customer-dialog";
import CustomerTable from "./customer-table";
import CustomerToolbar from "./customer-toolbar";
import usePosData from "../../contexts/use-pos-data";
import DataExchangeTools from "../data-exchange/data-exchange-tools";
import DataImportDialog from "../data-exchange/data-import-dialog";

function Customer() {
  const {
    customers, addCustomer, updateCustomer, removeCustomer,
    importWorkspaceRecords, businessSettings, dataError,
  } = usePosData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);

  function closeCustomerDialog() {
    setIsFormOpen(false);
    setCustomerToEdit(null);
  }

  async function handleAddCustomer(customer) {
    const savedCustomer = await addCustomer(customer);
    if (!savedCustomer) return;
    closeCustomerDialog();
  }

  function handleRequestEdit(customer) {
    setCustomerToEdit(customer);
    setIsFormOpen(true);
  }

  async function handleUpdateCustomer(customer) {
    const savedCustomer = await updateCustomer(customer);
    if (!savedCustomer) return;
    closeCustomerDialog();
  }

  function handleRequestDelete(customer) {
    closeCustomerDialog();
    setCustomerToDelete(customer);
  }

  async function handleConfirmDelete() {
    if (!customerToDelete) return;
    const removed = await removeCustomer(customerToDelete.id);
    if (!removed) return;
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
        exchangeTools={
          <DataExchangeTools
            entity="customers"
            records={customers}
            businessName={businessSettings.businessName}
            onImport={() => setIsImportOpen(true)}
            compact
          />
        }
        onAddCustomer={() => {
          setCustomerToEdit(null);
          setIsFormOpen(true);
        }}
      />

      {isImportOpen && (
        <DataImportDialog
          entity="customers"
          existingRecords={customers}
          dataError={dataError}
          onClose={() => setIsImportOpen(false)}
          onImport={(records) => importWorkspaceRecords("customers", records)}
        />
      )}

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
