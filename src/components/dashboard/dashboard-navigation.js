import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  UsersRound,
  Wallet,
  ChartNoAxesCombined,
  Settings,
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
      { id: "sales-checkout", label: "Checkout", path: "/sales" },
      { id: "sales-history", label: "Sales history", path: "/sales/history" },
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
  },
  { id: "settings", label: "Settings", Icon: Settings, path: "/settings" },
];

export const dashboardPages = dashboardNavigation.flatMap((item) =>
  item.children?.length ? item.children : [item],
);

export default dashboardNavigation;