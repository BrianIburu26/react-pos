import { ArrowUpRight, Boxes, Wrench } from "lucide-react";
import { useState } from "react";
import AdvancedServiceCheckout from "./advanced-service-checkout";
import SalesHeader from "./sales-components/sales-header";
import SalesLayout from "./sales-components/sales-layout";
import SalesCart from "./sales-components/sales-cart";
import useSalesFunction from "./sales-components/sales-functions";
import SalesReceipt from "./sales-components/sales-receipt";
import usePosData from "../../contexts/use-pos-data";

function Sales() {
  const { products, services, customers, recordSale, businessSettings, workspaceBusiness } =
    usePosData();

  const canSellProducts = ["products", "both"].includes(
    businessSettings.offering,
  );
  const canSellServices = ["services", "both"].includes(
    businessSettings.offering,
  );
  const availableProducts = canSellProducts ? products : [];
  const availableServices = canSellServices ? services : [];
  const [checkoutPage, setCheckoutPage] = useState("products");
  const showServices = canSellServices && (!canSellProducts || checkoutPage === "services");

  const {
    cart,
    cartTotal,
    discount,
    setDiscount,
    cashReceived,
    setCashReceived,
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
    services: [],
    canSellServices: false,
    customers,
    canSellProducts,
    onRecordSale: recordSale,
  });

  return (
    <section className="dashboard-panel sales-checkout-panel">
      <SalesHeader />
      {canSellProducts && canSellServices && (
        <nav className="checkout-pages" aria-label="Checkout type">
          <button type="button" aria-pressed={!showServices} onClick={() => setCheckoutPage("products")}>
            <span className="checkout-page-icon"><Boxes size={21} aria-hidden="true" /></span>
            <span><strong>Products</strong><small>Items, cart and payment</small></span>
            <ArrowUpRight className="checkout-page-arrow" size={17} aria-hidden="true" />
          </button>
          <button type="button" aria-pressed={showServices} onClick={() => setCheckoutPage("services")}>
            <span className="checkout-page-icon"><Wrench size={21} aria-hidden="true" /></span>
            <span><strong>Services</strong><small>Jobs, parts and profit</small></span>
            <ArrowUpRight className="checkout-page-arrow" size={17} aria-hidden="true" />
          </button>
        </nav>
      )}

      {canSellServices && (
        <section hidden={!showServices} aria-label="Services checkout">
          <AdvancedServiceCheckout
            services={availableServices}
            products={products}
            customers={customers}
            recordSale={recordSale}
            currency={businessSettings.currencySymbol}
          />
        </section>
      )}

      {canSellProducts && (
        <section hidden={showServices} aria-label="Products checkout">
          <div className="sales-pos-layout">
            <SalesLayout
              products={availableProducts}
              canSellProducts={canSellProducts}
              canSellServices={false}
              lineItems={lineItems}
              onAddLine={handleAddLine}
              onChangeLine={handleChangeLine}
              onRemoveLine={handleRemoveLine}
            />

            <aside className="sales-cart-panel">
              <SalesCart
                cart={cart}
                total={cartTotal}
                discount={discount}
                onDiscountChange={workspaceBusiness?.posActions?.includes("discount") ? setDiscount : undefined}
                cashReceived={cashReceived}
                onCashReceivedChange={setCashReceived}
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
        </section>
      )}

      {completedSale && (
        <SalesReceipt sale={completedSale} onClose={handleCloseReceipt} />
      )}
    </section>
  );
}

export default Sales;
