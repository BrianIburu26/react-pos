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
  { id: "sales", label: "Sales & POS", Icon: ShoppingCart, path: "/sales" },
  { id: "inventory", label: "Inventory", Icon: Package, path: "/inventory" },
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
export default dashboardNavigation;
