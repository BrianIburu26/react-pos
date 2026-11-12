import InventoryPagination from "../inventory/inventory-pagination";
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
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);

  const searchText = searchTerm.trim().toLowerCase();

  const filteredExpenses = expenses.filter((expense) => {
    const expenseText =
      `${expense.date} ${expense.category} ${expense.description} ` +
      `${expense.amount} ${expense.paymentMethod}`;

    return expenseText.toLowerCase().includes(searchText);
  });

  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageExpenses = filteredExpenses.slice((currentPage - 1) * pageSize, currentPage * pageSize);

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
    <section className="tw:min-w-0 tw:rounded-2xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-4 tw:sm:p-6">
      <div className="tw:grid tw:items-end tw:gap-4 tw:lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div>
          <h2 className="tw:m-0 tw:text-xl tw:font-bold tw:text-brayo-ink">Expenses</h2>
          <p className="tw:mt-1 tw:mb-0 tw:text-sm tw:text-brayo-muted">Track and review your business costs.</p>
        </div>

        <label className="tw:grid tw:min-w-0 tw:gap-1.5 tw:text-sm tw:font-semibold tw:text-brayo-ink">
          <span>Search expenses</span>
          <input
            className="tw:min-h-11 tw:w-full tw:min-w-0 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:px-3 tw:text-base tw:font-normal tw:text-brayo-ink"
            type="search"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setPage(1);
            }}
            placeholder="Search by category, description or payment method"
          />
        </label>

        <div className="tw:flex tw:min-w-0 tw:flex-wrap tw:items-center tw:gap-2">
          <DataExchangeTools
            entity="expenses"
            records={expenses}
            businessName={businessSettings.businessName}
            currencySymbol={businessSettings.currencySymbol}
            onImport={() => setIsImportOpen(true)}
            compact
          />
          <button
            className="tw:min-h-11 tw:w-full tw:cursor-pointer tw:rounded-lg tw:border-0 tw:bg-brayo-primary tw:px-4 tw:font-semibold tw:text-white tw:hover:brightness-90 tw:sm:w-auto"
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
        expenses={pageExpenses}
        currencySymbol={businessSettings.currencySymbol}
        onRequestEdit={handleRequestEdit}
        onRequestDelete={setExpenseToDelete}
      />

      {filteredExpenses.length > 0 && (
        <InventoryPagination
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={pageSize}
          totalProducts={filteredExpenses.length}
          itemLabel="expenses"
          onPageChange={setPage}
          onItemsPerPageChange={(value) => {
            setPageSize(value);
            setPage(1);
          }}
        />
      )}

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
