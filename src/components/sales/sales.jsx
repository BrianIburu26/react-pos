import { initialProducts } from "../inventory/inventory-products";
import SalesHeader from "./sales-components/sales-header";
import SalesLayout from "./sales-components/sales-layout";
import SalesCart from "./sales-components/sales-cart";
import SalesFunction from "./sales-components/sales-functions";
import SalesReceipt from "./sales-components/sales-receipt";

function Sales() {
  const {
    cart,
    cartTotal,
    lineItems,
    paymentMethod,
    setPaymentMethod,
    completedSale,
    checkoutError,
    handleAddLine,
    handleChangeLine,
    handleRemoveLine,
    handleCompleteSale,
    handleCloseReceipt,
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
          <SalesCart
            cart={cart}
            total={cartTotal}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            onCompleteSale={handleCompleteSale}
            completedSale={completedSale}
            checkoutError={checkoutError}
          />
        </aside>
      </div>
      {completedSale && (
        <SalesReceipt sale={completedSale} onClose={handleCloseReceipt} />
      )}
    </section>
  );
}

export default Sales;
