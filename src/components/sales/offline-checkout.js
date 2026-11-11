import { useEffect, useState } from "react";

function read(key, fallback) {
  try {
    return key ? JSON.parse(localStorage.getItem(key)) ?? fallback : fallback;
  } catch {
    return fallback;
  }
}

export function useDraftField(scope, field, initial) {
  const key = scope && scope + ":" + field;
  const [value, setValue] = useState(() => read(key, typeof initial === "function" ? initial() : initial));
  useEffect(() => {
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Continue using the current draft in memory.
    }
  }, [key, value]);
  return [value, setValue];
}

export function pendingSales(scope) {
  if (!scope) return [];
  try {
    return Object.keys(localStorage)
    .filter((key) => key.startsWith(scope + ":pending:"))
    .map((key) => ({ key, sale: read(key, null) }))
    .filter(({ sale }) => sale)
    .sort((a, b) => a.sale.createdAt.localeCompare(b.sale.createdAt));
  } catch {
    return [];
  }
}

export function queueCashSale(scope, sale, expectedTotal) {
  const checkout = sale.serviceCheckout;
  const payment = checkout?.amountPaid ?? sale.amountPaid;
  const method = checkout?.paymentMethod ?? sale.paymentMethod;
  if (!scope || method !== "cash" || !Number.isFinite(expectedTotal) || expectedTotal <= 0 ||
    !Number.isFinite(payment) || payment < expectedTotal) {
    throw new Error("Only fully paid cash sales can be queued offline. Your draft is still open.");
  }
  const requestId = sale.requestId ?? crypto.randomUUID();
  const payload = checkout
    ? { requestId, offline: true, serviceCheckout: { ...checkout, offlineExpectedTotal: expectedTotal } }
    : { requestId, offline: true, items: sale.items, paymentMethod: "cash", amountPaid: payment,
        discount: sale.discount, customerId: sale.customerId, total: expectedTotal };
  try {
    localStorage.setItem(scope + ":pending:" + requestId, JSON.stringify({
      payload, total: expectedTotal, change: Math.max(0, payment - expectedTotal),
      createdAt: new Date().toISOString(),
    }));
  } catch {
    throw new Error("This browser could not store the sale. Keep the draft open until you reconnect.");
  }
  return { queued: true };
}

