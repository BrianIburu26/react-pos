import { formatCurrency } from "../../format-currency.js";

const mobileAction = "tw:min-h-11 tw:rounded-lg tw:border tw:border-solid tw:px-3 tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2";

function ExpenseCards({ expenses, currencySymbol, onRequestEdit, onRequestDelete }) {
  if (expenses.length === 0) {
    return (
      <p className="tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:p-4 tw:text-brayo-muted tw:lg:hidden">
        No expenses match your search.
      </p>
    );
  }

  return (
    <ul className="tw:m-0 tw:grid tw:list-none tw:gap-3 tw:p-0 tw:lg:hidden" aria-label="Expenses">
      {expenses.map((expense) => (
        <li key={expense.id} className="tw:grid tw:min-w-0 tw:gap-3 tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-4 tw:text-brayo-ink">
          <div className="tw:flex tw:flex-wrap tw:items-baseline tw:justify-between tw:gap-x-3 tw:gap-y-1">
            <strong className="tw:min-w-0 tw:wrap-anywhere">{expense.category}</strong>
            <strong className="tw:tabular-nums">{formatCurrency(expense.amount, currencySymbol)}</strong>
          </div>
          <p className="tw:m-0 tw:wrap-anywhere tw:text-sm">{expense.description}</p>
          <p className="tw:m-0 tw:text-sm tw:text-brayo-muted">
            {expense.date} · {expense.paymentMethod}
          </p>
          <div className="tw:grid tw:grid-cols-2 tw:gap-2">
            <button
              type="button"
              className={mobileAction + " tw:cursor-pointer tw:border-brayo-border tw:bg-brayo-page tw:text-brayo-ink"}
              onClick={() => onRequestEdit(expense)}
            >
              Edit
            </button>
            <button
              type="button"
              className={mobileAction + " tw:cursor-pointer tw:border-red-500 tw:bg-transparent tw:text-brayo-ink"}
              onClick={() => onRequestDelete(expense)}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ExpenseTable({ expenses, currencySymbol = "KSh", onRequestEdit, onRequestDelete }) {
  return (
    <>
      <ExpenseCards expenses={expenses} currencySymbol={currencySymbol} onRequestEdit={onRequestEdit} onRequestDelete={onRequestDelete} />
      <div className="tw:w-full tw:min-w-0 tw:overflow-x-auto tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:max-lg:hidden">
        <table className="tw:w-full tw:min-w-[650px] tw:border-collapse tw:text-left tw:text-sm tw:text-brayo-ink tw:[&_td]:border-b tw:[&_td]:border-solid tw:[&_td]:border-brayo-border tw:[&_td]:p-3 tw:[&_th]:bg-brayo-page tw:[&_th]:p-3 tw:[&_th]:text-brayo-muted">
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
                <td colSpan="6" className="tw:text-center tw:text-brayo-muted">
                  No expenses match your search.
                </td>
              </tr>
            ) : (
              expenses.map((expense) => (
                <tr key={expense.id} className="tw:even:bg-brayo-page/50 tw:hover:bg-brayo-page">
                  <td>{expense.date}</td>
                  <td><span className="tw:inline-flex tw:rounded-md tw:bg-brayo-page tw:px-2 tw:py-1 tw:font-semibold">{expense.category}</span></td>
                  <td className="tw:wrap-anywhere">{expense.description}</td>
                  <td className="tw:whitespace-nowrap tw:font-semibold tw:tabular-nums">{formatCurrency(expense.amount, currencySymbol)}</td>
                  <td>{expense.paymentMethod}</td>
                  <td>
                    <div className="tw:flex tw:gap-2">
                      <button
                        className="tw:min-h-9 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:px-3 tw:font-semibold tw:text-brayo-ink"
                        type="button"
                        onClick={() => onRequestEdit(expense)}
                      >
                        Edit
                      </button>

                      <button
                        className="tw:min-h-9 tw:cursor-pointer tw:rounded-lg tw:border tw:border-solid tw:border-red-500 tw:bg-transparent tw:px-3 tw:font-semibold tw:text-brayo-ink"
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
    </>
  );
}

export default ExpenseTable;
