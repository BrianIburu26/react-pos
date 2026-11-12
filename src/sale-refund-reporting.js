const refundDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi" });

export function getSaleRefundEntries(sales) {
  return sales.flatMap((sale) => (sale.refunds ?? []).map((refund) => {
    const date = new Date(refund.at ?? "");
    const reversedCost = (refund.items ?? []).reduce((sum, item) => {
      if (!item.restocked) return sum;
      const original = sale.items?.find((line) => line.id === item.lineId);
      return sum + Number(original?.costPrice ?? 0) * Number(item.quantity ?? 0);
    }, 0);
    return {
      date: Number.isNaN(date.getTime()) ? sale.date : refundDate.format(date),
      total: -Number(refund.amount ?? 0),
      cost: -reversedCost,
      isRefund: true,
    };
  }));
}
