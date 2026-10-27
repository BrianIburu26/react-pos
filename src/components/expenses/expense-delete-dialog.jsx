function ExpenseDeleteDialog({ expense, onCancel, onConfirm }) {
  if (!expense) return null;

  return (
    <div
      className="expense-delete-dialog-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="expense-delete-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <p>CONFIRM DELETE</p>

        <h2 id="expense-delete-title">Delete this expense?</h2>

        <p>
          Remove <strong>{expense.description}</strong> from the current expense
          list?
        </p>

        <div className="expense-delete-dialog-actions">
          <button
            className="expense-delete-cancel"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className="expense-delete-confirm"
            type="button"
            onClick={onConfirm}
          >
            Delete expense
          </button>
        </div>
      </section>
    </div>
  );
}

export default ExpenseDeleteDialog;
