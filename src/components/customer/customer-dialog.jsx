import CustomerForm from "./customer-form";

function CustomerDialog({
  customer,
  onClose,
  onAddCustomer,
  onUpdateCustomer,
}) {
  const isEditing = Boolean(customer);

  return (
    <div
      className="customer-dialog-backdrop"
      role="presentation"
      onClick={onClose}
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
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <CustomerForm
          key={customer?.id ?? "new-customer"}
          customer={customer}
          onAddCustomer={onAddCustomer}
          onUpdateCustomer={onUpdateCustomer}
          onCancel={onClose}
        />
      </section>
    </div>
  );
}

export default CustomerDialog;

