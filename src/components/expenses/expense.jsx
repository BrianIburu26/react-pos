import { useState } from "react";
import { initialExpenses } from "./expense-data";
import ExpenseDialog from "./expense-dialog";
import ExpenseTable from "./expense-table";

function Expense() {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [isFormOpen, setIsFormOpen] = useState(false);

  function handleAddExpense(newExpense) {
    setExpenses((currentExpenses) => [newExpense, ...currentExpenses]);
    setIsFormOpen(false);
  }

  return (
    <section className="dashboard-panel expenses-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Expenses</h2>
          <p>Track and review your business costs.</p>
        </div>

        <button
          className="inventory-add-button"
          type="button"
          onClick={() => setIsFormOpen(true)}
        >
          Add expense
        </button>
      </div>

      {isFormOpen && (
        <ExpenseDialog
          onClose={() => setIsFormOpen(false)}
          onAddExpense={handleAddExpense}
        />
      )}

      <ExpenseTable expenses={expenses} />
    </section>
  );
}

export default Expense;
