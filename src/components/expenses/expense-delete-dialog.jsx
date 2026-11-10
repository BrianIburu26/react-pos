function ExpenseDeleteDialog({ expense, onCancel, onConfirm }) {
  if (!expense) return null;

  return (
    <div
      className="tw:fixed tw:inset-0 tw:z-[1600] tw:grid tw:place-items-center tw:overflow-y-auto tw:bg-slate-950/50 tw:p-3 tw:backdrop-blur-sm tw:max-sm:items-end tw:sm:p-5"
      role="presentation"
      onClick={onCancel}
    >
      <section
        className="tw:max-h-[calc(100dvh-1.5rem)] tw:w-full tw:overflow-y-auto tw:rounded-2xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-ink tw:shadow-xl tw:max-w-[440px] tw:p-5 tw:sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="tw:m-0 tw:text-xs tw:font-bold tw:tracking-widest tw:text-brayo-muted">CONFIRM DELETE</p>

        <h2 id="expense-delete-title" className="tw:my-2 tw:text-xl tw:font-bold">Delete this expense?</h2>

        <p className="tw:m-0 tw:wrap-anywhere tw:text-sm tw:leading-relaxed tw:text-brayo-muted">
          Remove <strong>{expense.description}</strong> from the current expense
          list?
        </p>

        <div className="tw:flex tw:flex-col-reverse tw:gap-2 tw:sm:flex-row tw:sm:justify-end tw:mt-5">
          <button
            className="tw:inline-flex tw:min-h-11 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-solid tw:px-4 tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-ink tw:hover:bg-brayo-page"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className="tw:inline-flex tw:min-h-11 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-solid tw:px-4 tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:border-transparent tw:bg-red-700 tw:text-white tw:hover:bg-red-800"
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
