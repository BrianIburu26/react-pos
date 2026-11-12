import { formatCurrency } from "../../format-currency.js";

export function formatReportCurrency(amount, currencySymbol = "KSh") {
  return formatCurrency(amount, currencySymbol);
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

export function parseReportDate(dateKey) {
  const [year, month, day] = String(dateKey).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatReportDate(dateKey) {
  if (!dateKey) return "—";
  const date = parseReportDate(dateKey);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatReportHourRange(hour) {
  const start = new Date(2000, 0, 1, hour);
  const end = new Date(2000, 0, 1, hour + 1);
  const formatter = new Intl.DateTimeFormat("en-KE", { hour: "numeric" });
  return formatter.format(start) + " – " + formatter.format(end);
}
export function getDateRangeForPeriod(period, today = new Date()) {
  const end = new Date(today);
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);

  if (period === "yesterday") {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  } else if (period === "this-week") {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  } else if (period === "last-7-days") {
    start.setDate(start.getDate() - 6);
  } else if (period === "this-month") {
    start.setDate(1);
  } else if (period === "last-month") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 1);
    end.setDate(0);
  } else if (period === "this-year") {
    start.setMonth(0, 1);
  }

  return {
    from: getLocalDateKey(start),
    to: getLocalDateKey(end),
  };
}

function bucketForDate(date, grouping) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);

  if (grouping === "weekly") {
    value.setDate(value.getDate() - ((value.getDay() + 6) % 7));
    return {
      key: getLocalDateKey(value),
      label: value.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
      }),
    };
  }

  if (grouping === "monthly") {
    value.setDate(1);
    return {
      key:
        String(value.getFullYear()) +
        "-" +
        String(value.getMonth() + 1).padStart(2, "0"),
      label: value.toLocaleDateString("en-KE", {
        month: "short",
        year: "2-digit",
      }),
    };
  }

  if (grouping === "yearly") {
    return {
      key: String(value.getFullYear()),
      label: String(value.getFullYear()),
    };
  }

  return {
    key: getLocalDateKey(value),
    label: value.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
    }),
  };
}

export function buildReportBuckets(fromDate, toDate, grouping, sales, expenses) {
  if (!fromDate || !toDate) return [];

  let start = parseReportDate(fromDate);
  let end = parseReportDate(toDate);
  if (start > end) [start, end] = [end, start];

  const buckets = new Map();
  const cursor = new Date(start);
  let daysVisited = 0;

  while (cursor <= end && daysVisited < 5000) {
    const identity = bucketForDate(cursor, grouping);
    if (!buckets.has(identity.key)) {
      buckets.set(identity.key, {
        key: identity.key,
        label: identity.label,
        revenue: 0,
        cost: 0,
        expenses: 0,
        orders: 0,
        netProfit: 0,
      });
    }

    cursor.setDate(cursor.getDate() + 1);
    daysVisited += 1;
  }

  for (const sale of sales) {
    if (!sale.date) continue;
    const identity = bucketForDate(parseReportDate(sale.date), grouping);
    const bucket = buckets.get(identity.key);
    if (!bucket) continue;

    bucket.revenue += Number(sale.total || 0);
    bucket.cost += Number(sale.cost || 0);
    if (!sale.isRefund) bucket.orders += 1;
  }

  for (const expense of expenses) {
    if (!expense.date) continue;
    const identity = bucketForDate(parseReportDate(expense.date), grouping);
    const bucket = buckets.get(identity.key);
    if (!bucket) continue;

    bucket.expenses += Number(expense.amount || 0);
  }

  return [...buckets.values()].map((bucket) => ({
    ...bucket,
    netProfit: bucket.revenue - bucket.cost - bucket.expenses,
  }));
}

