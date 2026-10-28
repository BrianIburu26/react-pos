import { X } from "lucide-react";
import ExpenseForm from "./expense-form";

function ExpenseDialog({ expense, onClose, onAddExpense, onUpdateExpense }) {
  const isEditing = Boolean(expense);

  return (
    <div
      className="expense-dialog-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="expense-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="expense-dialog-header">
          <div>
            <p>EXPENSES</p>
            <h2 id="expense-dialog-title">
              {isEditing ? "Edit expense" : "Add an expense"}
            </h2>
            <span>
              {isEditing
                ? "Update the details for this expense."
                : "Record a cost for your business."}
            </span>
          </div>

          <button
            className="expense-dialog-close"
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
