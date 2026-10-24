import { useState } from "react";
import { Search } from "lucide-react";
import { initialCustomers } from "./customer-data";
import CustomerForm from "./customer-form";
import CustomerDeleteDialog from "./customer-delete-dialog";

function Customer() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const isEditing = Boolean(customerToEdit);

  function closeCustomerDialog() {
    setIsFormOpen(false);
    setCustomerToEdit(null);
  }

  function handleAddCustomer(newCustomer) {
    setCustomers((currentCustomers) => [newCustomer, ...currentCustomers]);
    closeCustomerDialog();
  }

  function handleRequestEdit(customer) {
    setCustomerToEdit(customer);
    setIsFormOpen(true);
  }

  function handleUpdateCustomer(updatedCustomer) {
    setCustomers((currentCustomers) =>
      currentCustomers.map((customer) =>
        customer.id === updatedCustomer.id ? updatedCustomer : customer,
      ),
    );

    closeCustomerDialog();
  }

  function handleRequestDelete(customer) {
    closeCustomerDialog();
    setCustomerToDelete(customer);
  }

  function handleConfirmDelete() {
    if (!customerToDelete) return;

    setCustomers((currentCustomers) =>
      currentCustomers.filter(
        (customer) => customer.id !== customerToDelete.id,
      ),
    );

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
      <div className="dashboard-panel-heading">
        <div>
          <h2>Customers</h2>
          <p>View and manage your customer contact details.</p>
        </div>

        <div className="customers-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Search by name, phone or email"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <button
          className="inventory-add-button"
          type="button"
          onClick={() => {
            setCustomerToEdit(null);
            setIsFormOpen(true);
          }}
        >
          Add customer
        </button>
      </div>

      {isFormOpen && (
        <div
          className="customer-dialog-backdrop"
          role="presentation"
          onClick={closeCustomerDialog}
        >
          <section
            className="customer-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="customer-dialog-header">
              <div>
                <p>{isEditing ? "EDIT CUSTOMER" : "CUSTOMERS"}</p>
                <h2 id="customer-dialog-title">
                  {isEditing ? "Edit customer" : "Add a customer"}
                </h2>
                <span>
                  {isEditing
                    ? "Update this customer's contact details."
                    : "Save contact details for future sales."}
                </span>
              </div>

              <button
                className="customer-dialog-close"
                type="button"
                aria-label="Close dialog"
                onClick={closeCustomerDialog}
              >
                ×
              </button>
            </header>

            <CustomerForm
              key={customerToEdit?.id ?? "new-customer"}
              customer={customerToEdit}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onCancel={closeCustomerDialog}
            />
          </section>
        </div>
      )}

      <div className="customers-table-wrap">
        <table className="customers-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Phone</th>
              <th scope="col">Email</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td className="customers-empty-row" colSpan="4">
                  {searchTerm
                    ? "No customers match your search."
                    : "No customers yet. Add your first customer."}
                </td>
              </tr>
            ) : (
              filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.email || "—"}</td>
                  <td>
                    <div className="customer-row-actions">
                      <button
                        className="customer-edit-button"
                        type="button"
                        onClick={() => handleRequestEdit(customer)}
                      >
                        Edit
                      </button>

                      <button
                        className="customer-delete-button"
                        type="button"
                        onClick={() => handleRequestDelete(customer)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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
