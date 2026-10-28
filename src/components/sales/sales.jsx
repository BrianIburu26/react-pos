import SalesHeader from "./sales-components/sales-header";
import SalesLayout from "./sales-components/sales-layout";
import SalesCart from "./sales-components/sales-cart";
import useSalesFunction from "./sales-components/sales-functions";
import SalesReceipt from "./sales-components/sales-receipt";
import usePosData from "../../contexts/use-pos-data";

function Sales() {
  const { products, services, customers, recordSale, businessSettings } =
    usePosData();

  const canSellProducts = ["products", "both"].includes(
    businessSettings.offering,
  );
  const canSellServices = ["services", "both"].includes(
    businessSettings.offering,
  );
  const availableProducts = canSellProducts ? products : [];
  const availableServices = canSellServices ? services : [];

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
    isCompletingSale,
    handleAddLine,
    handleChangeLine,
    handleRemoveLine,
    handleCompleteSale,
    handleCloseReceipt,
  } = useSalesFunction({
    products: availableProducts,
    services: availableServices,
    customers,
    canSellProducts,
    canSellServices,
    onRecordSale: recordSale,
  });

  return (
    <section className="dashboard-panel sales-checkout-panel">
      <SalesHeader />

      <div className="sales-pos-layout">
        <SalesLayout
          products={availableProducts}
          services={availableServices}
          canSellProducts={canSellProducts}
          canSellServices={canSellServices}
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
            isCompletingSale={isCompletingSale}
            currencySymbol={businessSettings.currencySymbol}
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
