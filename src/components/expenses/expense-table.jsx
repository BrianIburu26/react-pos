import { formatCurrency } from "../../format-currency.js";

function ExpenseTable({ expenses, currencySymbol = "KSh", onRequestEdit, onRequestDelete }) {
  return (
    <div className="expenses-table-wrap">
      <table className="expenses-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Payment method</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {expenses.length === 0 ? (
            <tr>
              <td colSpan="6" className="expenses-empty-row">
                No expenses match your search.
              </td>
            </tr>
          ) : (
            expenses.map((expense) => (
              <tr key={expense.id}>
                <td>{expense.date}</td>
                <td>{expense.category}</td>
                <td>{expense.description}</td>
                <td>{formatCurrency(expense.amount, currencySymbol)}</td>
                <td>{expense.paymentMethod}</td>
                <td>
                  <div className="expense-row-actions">
                    <button
                      className="expense-edit-button"
                      type="button"
                      onClick={() => onRequestEdit(expense)}
                    >
                      Edit
                    </button>

                    <button
                      className="expense-delete-button"
                      type="button"
                      onClick={() => onRequestDelete(expense)}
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

export default ExpenseTable;
