import { useState } from "react";
import ExpenseDeleteDialog from "./expense-delete-dialog";
import ExpenseDialog from "./expense-dialog";
import ExpenseTable from "./expense-table";
import ExpenseSummary from "./expense-summary";
import usePosData from "../../contexts/use-pos-data";
import DataExchangeTools from "../data-exchange/data-exchange-tools";
import DataImportDialog from "../data-exchange/data-import-dialog";

function Expense() {
  const {
    expenses,
    businessSettings,
    addExpense,
    updateExpense,
    removeExpense,
    importWorkspaceRecords,
    dataError,
  } = usePosData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);

  const searchText = searchTerm.trim().toLowerCase();

  const filteredExpenses = expenses.filter((expense) => {
    const expenseText =
      `${expense.date} ${expense.category} ${expense.description} ` +
      `${expense.amount} ${expense.paymentMethod}`;

    return expenseText.toLowerCase().includes(searchText);
  });

  async function handleAddExpense(newExpense) {
    const savedExpense = await addExpense(newExpense);
    if (!savedExpense) return;
    setIsFormOpen(false);
  }

  async function handleConfirmDelete() {
    if (!expenseToDelete) return;

    const removed = await removeExpense(expenseToDelete.id);
    if (!removed) return;

    setExpenseToDelete(null);
  }

  async function handleUpdateExpense(updatedExpense) {
    const savedExpense = await updateExpense(updatedExpense);
    if (!savedExpense) return;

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

        <div className="expenses-header-actions">
          <DataExchangeTools
            entity="expenses"
            records={expenses}
            businessName={businessSettings.businessName}
            currencySymbol={businessSettings.currencySymbol}
            onImport={() => setIsImportOpen(true)}
            compact
          />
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
      </div>

      {isImportOpen && (
        <DataImportDialog
          entity="expenses"
          existingRecords={expenses}
          dataError={dataError}
          onClose={() => setIsImportOpen(false)}
          onImport={(records) => importWorkspaceRecords("expenses", records)}
        />
      )}

      {isFormOpen && (
        <ExpenseDialog
          expense={expenseToEdit}
          onClose={handleCloseExpenseDialog}
          onAddExpense={handleAddExpense}
          onUpdateExpense={handleUpdateExpense}
        />
      )}

      <ExpenseSummary
        expenses={expenses}
        currencySymbol={businessSettings.currencySymbol}
      />

      <ExpenseTable
        expenses={filteredExpenses}
        currencySymbol={businessSettings.currencySymbol}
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
