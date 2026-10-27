import { useState } from "react";
import { initialExpenses } from "./expense-data";
import ExpenseDeleteDialog from "./expense-delete-dialog";
import ExpenseDialog from "./expense-dialog";
import ExpenseTable from "./expense-table";
import ExpenseSummary from "./expense-summary";

function Expense() {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const searchText = searchTerm.trim().toLowerCase();

  const filteredExpenses = expenses.filter((expense) => {
    const expenseText =
      `${expense.date} ${expense.category} ${expense.description} ` +
      `${expense.amount} ${expense.paymentMethod}`;

    return expenseText.toLowerCase().includes(searchText);
  });

  function handleAddExpense(newExpense) {
    setExpenses((currentExpenses) => [newExpense, ...currentExpenses]);
    setIsFormOpen(false);
  }

  function handleConfirmDelete() {
    if (!expenseToDelete) return;

    setExpenses((currentExpenses) =>
      currentExpenses.filter((expense) => expense.id !== expenseToDelete.id),
    );

    setExpenseToDelete(null);
  }

  function handleUpdateExpense(updatedExpense) {
    setExpenses((currentExpenses) =>
      currentExpenses.map((expense) =>
        expense.id === updatedExpense.id ? updatedExpense : expense,
      ),
    );

    setExpenseToEdit(null);
    setIsFormOpen(false);
  }

  function handleRequestEdit(expense) {
    setExpenseToEdit(expense);
    setIsFormOpen(true);
  }
  function handleCloseExpenseDialog() {
    setIsFormOpen(false);
    setExpenseToEdit(null);
  }

  return (
    <section className="dashboard-panel expenses-panel">
      <div className="dashboard-panel-heading expenses-heading">
        <div>
          <h2>Expenses</h2>
          <p>Track and review your business costs.</p>
        </div>

        <label className="expenses-search">
          <span>Search expenses</span>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by category, description or payment method"
          />
        </label>

        <button
          className="inventory-add-button"
          type="button"
          onClick={() => {
            setExpenseToEdit(null);
            setIsFormOpen(true);
          }}
        >
          Add expense
        </button>
      </div>

      {isFormOpen && (
        <ExpenseDialog
          expense={expenseToEdit}
          onClose={handleCloseExpenseDialog}
          onAddExpense={handleAddExpense}
          onUpdateExpense={handleUpdateExpense}
        />
      )}

      <ExpenseSummary expenses={expenses} />

      <ExpenseTable
        expenses={filteredExpenses}
        onRequestEdit={handleRequestEdit}
        onRequestDelete={setExpenseToDelete}
      />

      {expenseToDelete && (
        <ExpenseDeleteDialog
          expense={expenseToDelete}
          onCancel={() => setExpenseToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default Expense;
