import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  UsersRound,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  UserRoundCog,
  ShieldCheck,
} from "lucide-react";

const dashboardNavigation = [
  {
    id: "dashboard",
    label: "Dashboard",
    Icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    id: "sales",
    label: "Sales & POS",
    Icon: ShoppingCart,
    path: "/sales",
    children: [
      {
        id: "sales-checkout",
        label: "Checkout",
        path: "/sales",
        children: [
          { id: "checkout-products", label: "Products", path: "/sales", requiresProducts: true },
          { id: "checkout-services", label: "Services", path: "/sales/services", requiresServices: true },
        ],
      },
      { id: "sales-history", label: "Sales history", path: "/sales/history" },
      { id: "invoices", label: "Invoices & Balances", path: "/sales/invoices" },
      {
        id: "shift-closeout",
        label: "Shift Closeout",
        path: "/sales/closeout",
        children: [
          { id: "shift-transactions", label: "Transactions", path: "/sales/closeout" },
          { id: "shift-reconciliation", label: "Reconciliation", path: "/sales/closeout/reconciliation" },
          { id: "shift-history", label: "Closeout History", path: "/sales/closeout/history", requiresManager: true },
        ],
      },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    Icon: Package,
    path: "/inventory",
    children: [
      {
        id: "inventory-products",
        label: "Products & stock",
        path: "/inventory",
      },
      { id: "stock-movements", label: "Stock movements", path: "/inventory/movements" },
      {
        id: "inventory-services",
        label: "Services",
        path: "/inventory/services",
        requiresServices: true,
      },
      {
        id: "inventory-categories",
        label: "Categories",
        path: "/inventory/categories",
      },
    ],
  },
  { id: "customers", label: "Customers", Icon: UsersRound, path: "/customers" },
  { id: "expenses", label: "Expenses", Icon: Wallet, path: "/expenses" },
  {
    id: "reports",
    label: "Reports",
    Icon: ChartNoAxesCombined,
    path: "/reports",
    children: [
      { id: "reports-overview", label: "Overview", path: "/reports" },
      {
        id: "reports-top-products",
        label: "Top-selling products",
        path: "/reports/top-products",
      },
      {
        id: "reports-sales-times",
        label: "Busiest sales times",
        path: "/reports/sales-times",
      },
      {
        id: "reports-low-stock",
        label: "Low-stock products",
        path: "/reports/low-stock",
      },
    ],
  },
  { id: "settings", label: "Settings", Icon: Settings, path: "/settings" },
  { id: "team-access", label: "Team & access", Icon: UserRoundCog, path: "/team" },
  {
    id: "platform-admin",
    label: "Admin studio",
    Icon: ShieldCheck,
    path: "/admin",
    children: [
      { id: "platform-admin-inbox", label: "Project inbox", path: "/admin" },
      { id: "platform-admin-decisions", label: "Review ledger", path: "/admin/decisions" },
    ],
  },
];

function getDashboardPages(items) {
  return items.flatMap((item) => item.children?.length ? getDashboardPages(item.children) : [item]);
}

export const dashboardPages = getDashboardPages(dashboardNavigation);

export default dashboardNavigation;
