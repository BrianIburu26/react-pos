function CustomerTable({ customers, searchTerm, onEdit, onDelete }) {
  return (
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
          {customers.length === 0 ? (
            <tr>
              <td className="customers-empty-row" colSpan="4">
                {searchTerm
                  ? "No customers match your search."
                  : "No customers yet. Add your first customer."}
              </td>
            </tr>
          ) : (
            customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.phone}</td>
                <td>{customer.email || "—"}</td>
                <td>
                  <div className="customer-row-actions">
                    <button
                      className="customer-edit-button"
                      type="button"
                      onClick={() => onEdit(customer)}
                    >
                      Edit
                    </button>
                    <button
                      className="customer-delete-button"
                      type="button"
                      onClick={() => onDelete(customer)}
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
  );
}

export default CustomerTable;
