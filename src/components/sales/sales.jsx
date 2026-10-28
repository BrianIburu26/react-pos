import SalesHeader from "./sales-components/sales-header";
import SalesLayout from "./sales-components/sales-layout";
import SalesCart from "./sales-components/sales-cart";
import useSalesFunction from "./sales-components/sales-functions";
import SalesReceipt from "./sales-components/sales-receipt";
import useInventoryProducts from "../inventory/inventory-components/inventory-const-data";
import usePosData from "../../contexts/use-pos-data";

function Sales() {
  const { products } = useInventoryProducts();
  const { customers, recordSale } = usePosData();
  const {
    cart,
    cartTotal,
    lineItems,
    paymentMethod,
    setPaymentMethod,
    selectedCustomerId,
    setSelectedCustomerId,
    completedSale,
    checkoutError,
    handleAddLine,
    handleChangeLine,
    handleRemoveLine,
    handleCompleteSale,
    handleCloseReceipt,
  } = useSalesFunction({ products, customers, onRecordSale: recordSale });

  return (
    <section className="dashboard-panel sales-checkout-panel">
      <SalesHeader />

      <div className="sales-pos-layout">
        <SalesLayout
          products={products}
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
            customers={customers}
            selectedCustomerId={selectedCustomerId}
            onCustomerChange={setSelectedCustomerId}
            onCompleteSale={handleCompleteSale}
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
