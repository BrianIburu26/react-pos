import {
  ChartNoAxesCombined,
  Package,
  Receipt,
  ShoppingCart,
} from "lucide-react";

export const summaryCards = [
  {
    label: "Total sales",
    value: "KSh 0.00",
    note: "Today",
    Icon: ChartNoAxesCombined,
    tone: "teal",
  },
  {
    label: "Transactions",
    value: "0",
    note: "Completed sales",
    Icon: Receipt,
    tone: "blue",
  },
  {
    label: "Average sale",
    value: "KSh 0.00",
    note: "Per transaction",
    Icon: ShoppingCart,
    tone: "green",
  },
  {
    label: "Low stock",
    value: "0",
    note: "Products to review",
    Icon: Package,
    tone: "gold",
  },
];

export const profitItems = [
  { label: "Sales revenue", value: "KSh 0.00" },
  { label: "Product cost", value: "KSh 0.00" },
  { label: "Expenses", value: "KSh 0.00" },
  { label: "Net profit / loss", value: "KSh 0.00", net: true },
];
