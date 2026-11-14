import { ClipboardCheck, Ellipsis, ReceiptText, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";

const destinations = [
  { path: "/sales", label: "Checkout", Icon: ShoppingCart, pages: ["/sales", "/sales/services"] },
  { path: "/sales/invoices", label: "Invoices", Icon: ReceiptText, pages: ["/sales/invoices"] },
  { path: "/sales/closeout", label: "Closeout", Icon: ClipboardCheck, prefix: true },
];

export default function InstalledNavigation({ pathname, menuOpen, onToggleMenu }) {
  return (
    <nav className="installed-pos-navigation" aria-label="POS shortcuts">
      {destinations.map(({ path, label, Icon, pages, prefix }) => {
        const active = prefix ? pathname === path || pathname.startsWith(path + "/") : pages.includes(pathname);
        return (
          <Link key={path} to={path} data-active={active} aria-current={active ? "page" : undefined}>
            <Icon size={20} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
      <button id="installed-pos-more" type="button" aria-controls="main-navigation" aria-expanded={menuOpen} onClick={onToggleMenu}>
        <Ellipsis size={20} aria-hidden="true" />
        More
      </button>
    </nav>
  );
}
