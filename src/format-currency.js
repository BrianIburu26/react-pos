export function formatCurrency(amount, currencySymbol = "KSh") {
  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;
  const symbol =
    typeof currencySymbol === "string" && currencySymbol.trim()
      ? currencySymbol.trim()
      : "KSh";

  return `${symbol} ${safeAmount.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
