import { ShoppingCart } from "lucide-react";

function SalesHeader({ services }) {
  return (
    <header className="sales-checkout-heading">
      <div>
        <p className="sales-checkout-eyebrow">
          <ShoppingCart size={15} aria-hidden="true" />
          POINT OF SALE
        </p>
        <h2>{services ? "Service checkout" : "Product checkout"}</h2>
        <p>Build a sale, choose a customer and complete payment.</p>
      </div>

      <span className="sales-checkout-status">
        <span aria-hidden="true" />
        New sale
      </span>
    </header>
  );
}

export default SalesHeader;
