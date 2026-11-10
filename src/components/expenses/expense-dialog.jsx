import { X } from "lucide-react";
import ExpenseForm from "./expense-form";

function ExpenseDialog({ expense, onClose, onAddExpense, onUpdateExpense }) {
  const isEditing = Boolean(expense);

  return (
    <div
      className="tw:fixed tw:inset-0 tw:z-[1600] tw:grid tw:place-items-center tw:overflow-y-auto tw:bg-slate-950/50 tw:p-3 tw:backdrop-blur-sm tw:max-sm:items-end tw:sm:p-5"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="tw:max-h-[calc(100dvh-1.5rem)] tw:w-full tw:overflow-y-auto tw:rounded-2xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-ink tw:shadow-xl tw:max-w-[600px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="tw:flex tw:items-start tw:justify-between tw:gap-3 tw:border-b tw:border-solid tw:border-brayo-border tw:bg-brayo-page tw:p-5 tw:sm:p-6">
          <div>
            <p className="tw:m-0 tw:text-xs tw:font-bold tw:tracking-widest tw:text-brayo-muted">EXPENSES</p>
            <h2 id="expense-dialog-title" className="tw:my-2 tw:text-xl tw:font-bold">
              {isEditing ? "Edit expense" : "Add an expense"}
            </h2>
            <span className="tw:text-sm tw:text-brayo-muted">
              {isEditing
                ? "Update the details for this expense."
                : "Record a cost for your business."}
            </span>
          </div>

          <button
            className="tw:grid tw:size-11 tw:shrink-0 tw:cursor-pointer tw:place-items-center tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-ink tw:focus-visible:outline-2"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <ExpenseForm
          key={expense?.id ?? "new-expense"}
          expense={expense}
          onAddExpense={onAddExpense}
          onUpdateExpense={onUpdateExpense}
          onCancel={onClose}
        />
      </section>
    </div>
  );
}

export default ExpenseDialog;
