const cents = (value) => Math.round(Number(value || 0) * 100);

function getMethod(value) {
  const method = String(value || "").toLowerCase().replace(/[^a-z]/g, "");
  return ["cash", "mpesa"].includes(method) ? method : null;
}

export function getCloseoutEntries(sales, start, end) {
  const entries = [];
  const actorNames = new Map(sales.filter((sale) => sale.cashierId && sale.cashierName)
    .map((sale) => [sale.cashierId, sale.cashierName]));
  const startTime = Date.parse(start);
  const endTime = Date.parse(end);
  function add(sale, kind, method, at, received, change = 0, reference = "", actorId = null, actorName = null) {
    const time = Date.parse(at);
    const channel = getMethod(method);
    if (!channel || !Number.isFinite(time) || time < startTime || time >= endTime ||
      (!received && !change)) return;
    entries.push({
      receipt: sale.receiptNumber, kind, channel, at, received, change, reference,
      actor: actorName || actorNames.get(actorId) || (actorId ? "User " + actorId : "Unrecorded"),
    });
  }

  for (const sale of sales) {
    const checkout = sale.serviceCheckout;
    const installments = (checkout?.updates ?? sale.invoicePayments ?? [])
      .filter((payment) => Number(payment.amount) > 0);
    const installmentApplied = installments.reduce((sum, payment) =>
      sum + cents(payment.amount) - cents(payment.change), 0);
    const initialReceived = checkout?.request?.amountPaid != null
      ? cents(checkout.request.amountPaid)
      : Math.max(0, cents(sale.amountPaid) - installmentApplied);
    const initialChange = getMethod(sale.paymentMethod) === "cash"
      ? Math.max(0, initialReceived - cents(sale.total)) : 0;
    add(sale, "Sale", sale.paymentMethod, sale.completedAt, initialReceived, initialChange, sale.mpesaCode, sale.cashierId, sale.cashierName);

    for (const payment of installments) {
      add(sale, "Installment", payment.method, payment.at, cents(payment.amount),
        cents(payment.change), payment.mpesaCode, payment.userId, payment.actorName);
    }
    for (const refund of sale.refunds ?? []) {
      add(sale, refund.request?.void ? "Void" : "Refund", refund.request?.method,
        refund.at, -cents(refund.amount), 0, "", refund.userId, refund.actorName);
    }
  }
  return entries.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

export function summarizeCloseout(entries) {
  const totals = {
    cash: { sales: 0, installments: 0, refunds: 0, change: 0 },
    mpesa: { sales: 0, installments: 0, refunds: 0, change: 0 },
  };
  for (const entry of entries) {
    const total = totals[entry.channel];
    if (entry.kind === "Sale") total.sales += entry.received;
    else if (entry.kind === "Installment") total.installments += entry.received;
    else total.refunds -= entry.received;
    total.change += entry.change;
  }
  return totals;
}


export function getBusinessDayWindow(day) {
  const start = Date.parse(day + "T00:00:00+03:00");
  return { start, end: start + 86400000 };
}

export function getShiftOpening(sales, entries, start, end) {
  let earliest = end;
  for (const sale of sales) {
    const time = Date.parse(sale.completedAt);
    if (time >= start && time < earliest) earliest = time;
  }
  for (const entry of entries) {
    earliest = Math.min(earliest, Date.parse(entry.at));
  }
  return earliest < end ? earliest : null;
}
