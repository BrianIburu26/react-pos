import { Wallet } from "lucide-react";
import { formatCurrency } from "../../format-currency.js";

function ExpenseSummary({ expenses, currencySymbol = "KSh" }) {
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  return (
    <article className="dashboard-summary-card expenses-summary-card">
      <div className="summary-card-text">
        <p>Total expenses</p>
        <strong>{formatCurrency(totalExpenses, currencySymbol)}</strong>
        <small>{expenses.length} expenses recorded</small>
      </div>

      <span className="expenses-summary-icon">
        <Wallet size={22} aria-hidden="true" />
      </span>
    </article>
  );
}

export default ExpenseSummary;
