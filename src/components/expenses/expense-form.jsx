import { useState } from "react";

const fieldClass = "tw:box-border tw:min-h-11 tw:w-full tw:min-w-0 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-base tw:font-normal tw:text-brayo-ink tw:focus-visible:outline-2 tw:focus-visible:outline-brayo-primary";

function ExpenseForm({ expense, onAddExpense, onUpdateExpense, onCancel }) {
  const isEditing = Boolean(expense);

  const [date, setDate] = useState(expense?.date ?? "");
  const [category, setCategory] = useState(expense?.category ?? "");
  const [description, setDescription] = useState(expense?.description ?? "");
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [paymentMethod, setPaymentMethod] = useState(
    expense?.paymentMethod ?? "",
  );

  function handleSubmit(event) {
    event.preventDefault();

    const expenseDetails = {
      id: expense ? expense.id : Date.now(),
      date,
      category,
      description,
      amount: Number(amount),
      paymentMethod,
    };

    if (isEditing) {
      onUpdateExpense(expenseDetails);
    } else {
      onAddExpense(expenseDetails);
    }
  }

  return (
    <form className="tw:grid tw:grid-cols-1 tw:gap-4 tw:p-5 tw:sm:grid-cols-2 tw:sm:p-6" onSubmit={handleSubmit}>
      <label className="tw:grid tw:min-w-0 tw:gap-1.5 tw:text-sm tw:font-semibold">
        Date
        <input
          className={fieldClass}
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </label>

      <label className="tw:grid tw:min-w-0 tw:gap-1.5 tw:text-sm tw:font-semibold">
        Category
        <select
          className={fieldClass}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          required
        >
          <option value="">Choose a category</option>
          <option value="Rent">Rent</option>
          <option value="Utilities">Utilities</option>
          <option value="Transport">Transport</option>
          <option value="Supplies">Supplies</option>
          <option value="Other">Other</option>
        </select>
      </label>

      <label className="tw:grid tw:min-w-0 tw:gap-1.5 tw:text-sm tw:font-semibold">
        Description
        <input
          className={fieldClass}
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="e.g. Electricity bill"
          required
        />
      </label>

      <label className="tw:grid tw:min-w-0 tw:gap-1.5 tw:text-sm tw:font-semibold">
        Amount
        <input
          className={fieldClass}
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />
      </label>

      <label className="tw:grid tw:min-w-0 tw:gap-1.5 tw:text-sm tw:font-semibold">
        Payment method
        <select
          className={fieldClass}
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value)}
          required
        >
          <option value="">Choose a payment method</option>
          <option value="Cash">Cash</option>
          <option value="M-Pesa">M-Pesa</option>
          <option value="Card">Card</option>
          <option value="Bank transfer">Bank transfer</option>
        </select>
      </label>

      <div className="tw:flex tw:flex-col-reverse tw:gap-2 tw:sm:flex-row tw:sm:justify-end tw:col-span-full tw:border-t tw:border-solid tw:border-brayo-border tw:pt-4">
        <button type="button" className="tw:inline-flex tw:min-h-11 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-solid tw:px-4 tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:border-brayo-border tw:bg-brayo-surface tw:text-brayo-ink tw:hover:bg-brayo-page" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="tw:inline-flex tw:min-h-11 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-solid tw:px-4 tw:font-semibold tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:border-transparent tw:bg-brayo-primary tw:text-white tw:hover:brightness-90">
          {isEditing ? "Save changes" : "Save expense"}
        </button>
      </div>
    </form>
  );
}

export default ExpenseForm;
