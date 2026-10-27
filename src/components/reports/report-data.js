function dateDaysAgo(daysAgo) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export const sampleSales = [
  {
    id: "R-4821",
    date: dateDaysAgo(0),
    total: 3650,
    cost: 2480,
    paymentMethod: "M-Pesa",
    products: [
      { name: "USB-C Fast Charger 20W", quantity: 2, unitPrice: 1000 },
      { name: "Wireless Mouse", quantity: 1, unitPrice: 1650 },
    ],
  },
  {
    id: "R-4820",
    date: dateDaysAgo(0),
    total: 2200,
    cost: 1450,
    paymentMethod: "Cash",
    products: [{ name: "Power Bank 10,000mAh", quantity: 1, unitPrice: 2200 }],
  },
  {
    id: "R-4819",
    date: dateDaysAgo(1),
    total: 4850,
    cost: 3150,
    paymentMethod: "M-Pesa",
    products: [
      { name: "Bluetooth Earphones", quantity: 2, unitPrice: 1450 },
      { name: "USB-C Cable 1m", quantity: 3, unitPrice: 650 },
    ],
  },
  {
    id: "R-4818",
    date: dateDaysAgo(2),
    total: 1700,
    cost: 1080,
    paymentMethod: "Card",
    products: [
      { name: "Wireless Mouse", quantity: 1, unitPrice: 850 },
      { name: "USB-C Cable 1m", quantity: 2, unitPrice: 425 },
    ],
  },
  {
    id: "R-4817",
    date: dateDaysAgo(3),
    total: 6200,
    cost: 4120,
    paymentMethod: "M-Pesa",
    products: [
      { name: "USB-C Fast Charger 20W", quantity: 3, unitPrice: 1000 },
      { name: "Bluetooth Earphones", quantity: 1, unitPrice: 3200 },
    ],
  },
  {
    id: "R-4816",
    date: dateDaysAgo(5),
    total: 2850,
    cost: 1880,
    paymentMethod: "Cash",
    products: [
      { name: "Power Bank 10,000mAh", quantity: 1, unitPrice: 2200 },
      { name: "USB-C Cable 1m", quantity: 2, unitPrice: 325 },
    ],
  },
  {
    id: "R-4815",
    date: dateDaysAgo(8),
    total: 4100,
    cost: 2670,
    paymentMethod: "M-Pesa",
    products: [
      { name: "Bluetooth Earphones", quantity: 1, unitPrice: 1450 },
      { name: "USB-C Fast Charger 20W", quantity: 2, unitPrice: 1325 },
    ],
  },
  {
    id: "R-4814",
    date: dateDaysAgo(12),
    total: 1950,
    cost: 1240,
    paymentMethod: "Card",
    products: [
      { name: "Wireless Mouse", quantity: 1, unitPrice: 850 },
      { name: "USB-C Cable 1m", quantity: 2, unitPrice: 550 },
    ],
  },
  {
    id: "R-4813",
    date: dateDaysAgo(18),
    total: 5300,
    cost: 3520,
    paymentMethod: "M-Pesa",
    products: [
      { name: "Power Bank 10,000mAh", quantity: 2, unitPrice: 2200 },
      { name: "Bluetooth Earphones", quantity: 1, unitPrice: 900 },
    ],
  },
];

export const sampleExpenses = [
  { date: dateDaysAgo(0), amount: 1200, category: "Transport" },
  { date: dateDaysAgo(2), amount: 15000, category: "Rent" },
  { date: dateDaysAgo(4), amount: 850, category: "Supplies" },
  { date: dateDaysAgo(8), amount: 2400, category: "Utilities" },
  { date: dateDaysAgo(14), amount: 1800, category: "Transport" },
  { date: dateDaysAgo(22), amount: 15000, category: "Rent" },
];

export function formatReportCurrency(amount) {
  return `KSh ${Number(amount || 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatReportDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
  });
}
