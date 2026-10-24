import { useState } from "react";

function ExpenseForm({ onAddExpense, onCancel }) {
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const newExpense = {
      id: Date.now(),
      date,
      category,
      description,
      amount: Number(amount),
      paymentMethod,
    };

    onAddExpense(newExpense);
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <label>
        Date
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </label>

      <label>
        Category
        <select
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

      <label>
        Description
        <input
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="e.g. Electricity bill"
          required
        />
      </label>

      <label>
        Amount
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />
      </label>

      <label>
        Payment method
        <select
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

      <div className="expense-form-actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit">Save expense</button>
      </div>
    </form>
  );
}

export default ExpenseForm;
