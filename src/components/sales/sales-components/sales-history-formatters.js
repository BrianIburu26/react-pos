export function formatSaleDate(sale) {
  const date = sale.completedAt
    ? new Date(sale.completedAt)
    : new Date(sale.date + "T00:00:00");

  if (Number.isNaN(date.getTime())) return sale.date || "—";

  return date.toLocaleString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatPaymentMethod(method) {
  if (!method) return "—";
  if (method.toLowerCase() === "mpesa") return "M-Pesa";
  return method.charAt(0).toUpperCase() + method.slice(1);
}
