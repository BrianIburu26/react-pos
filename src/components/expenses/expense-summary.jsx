import { Wallet } from "lucide-react";

function ExpenseSummary({ expenses }) {
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  return (
    <article className="dashboard-summary-card expenses-summary-card">
      <div className="summary-card-text">
        <p>Total expenses</p>
        <strong>KSh {totalExpenses.toFixed(2)}</strong>
        <small>{expenses.length} expenses recorded</small>
      </div>

      <span className="expenses-summary-icon">
        <Wallet size={22} aria-hidden="true" />
      </span>
    </article>
  );
}

export default ExpenseSummary;
