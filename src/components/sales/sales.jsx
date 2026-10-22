import { initialProducts } from "../inventory/inventory-products";
import SalesHeader from "./sales-components/sales-header";
import SalesLayout from "./sales-components/sales-layout";
import SalesCart from "./sales-components/sales-cart";
import SalesFunction from "./sales-components/sales-functions";

function Sales() {
  const {
    cart,
    cartTotal,
    lineItems,
    handleAddLine,
    handleChangeLine,
    handleRemoveLine,
  } = SalesFunction({ initialProducts });

  return (
    <section className="dashboard-panel">
      <SalesHeader />

      <div className="sales-pos-layout">
        <SalesLayout
          products={initialProducts}
          lineItems={lineItems}
          onAddLine={handleAddLine}
          onChangeLine={handleChangeLine}
          onRemoveLine={handleRemoveLine}
        />

        <aside className="sales-cart-panel">
          <SalesCart cart={cart} total={cartTotal} />
        </aside>
      </div>
    </section>
  );
}

export default Sales;
