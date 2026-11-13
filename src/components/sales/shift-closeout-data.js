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
