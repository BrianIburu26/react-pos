import { Wallet } from "lucide-react";
import { formatCurrency } from "../../format-currency.js";

function ExpenseSummary({ expenses, currencySymbol = "KSh" }) {
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  return (
    <article className="tw:my-4 tw:flex tw:min-w-0 tw:items-center tw:justify-between tw:gap-4 tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:p-4 tw:sm:p-5">
      <div className="tw:grid tw:min-w-0 tw:gap-1">
        <p className="tw:m-0 tw:text-sm tw:font-semibold tw:text-brayo-muted">Total expenses</p>
        <strong className="tw:wrap-anywhere tw:text-2xl tw:font-bold tw:tabular-nums tw:text-brayo-ink">{formatCurrency(totalExpenses, currencySymbol)}</strong>
        <small className="tw:text-sm tw:text-brayo-muted">{expenses.length} expenses recorded</small>
      </div>

      <span className="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-brayo-primary tw:text-white">
        <Wallet size={22} aria-hidden="true" />
      </span>
    </article>
  );
}

export default ExpenseSummary;
