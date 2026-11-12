import { ArrowRight, ShoppingBag, X } from "lucide-react";
import { formatCurrency } from "../../format-currency.js";
import { useAuth } from "../../auth/auth-context.js";
import { pendingSales, queueCashSale } from "./offline-checkout.js";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import AdvancedServiceCheckout from "./advanced-service-checkout";
import SalesHeader from "./sales-components/sales-header";
import SalesLayout from "./sales-components/sales-layout";
import SalesCart from "./sales-components/sales-cart";
import useSalesFunction from "./sales-components/sales-functions";
import SalesReceipt from "./sales-components/sales-receipt";
import usePosData from "../../contexts/use-pos-data";

function Sales({ checkoutType }) {
  const { user } = useAuth();
  const { workspaceBusiness } = usePosData();
  const scope = user?.id && workspaceBusiness?.id ? "brayo:" + workspaceBusiness.id + ":" + user.id : "";
  return <SalesCheckout key={scope} scope={scope} checkoutType={checkoutType} />;
}

function SalesCheckout({ scope, checkoutType }) {
  const paymentDrawer = useRef(null);
  const { products, services, customers, recordSale, businessSettings, workspaceBusiness } =
    usePosData();

  const [online, setOnline] = useState(() => navigator.onLine);
  const [queued, setQueued] = useState(() => pendingSales(scope));
  const [syncError, setSyncError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedSale, setLastSyncedSale] = useState(null);
  const [syncedReceipt, setSyncedReceipt] = useState(null);
  const syncSale = useEffectEvent(recordSale);

  useEffect(() => {
    function updateConnection() {
      setOnline(navigator.onLine);
      setSyncError("");
      setQueued(pendingSales(scope));
    }
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    window.addEventListener("storage", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
      window.removeEventListener("storage", updateConnection);
    };
  }, [scope]);

  useEffect(() => {
    if (!online || !queued.length || syncError) return;
    let active = true;

    async function sync() {
      if (!active) return;
      setSyncing(true);
      try {
        for (const { key, sale } of pendingSales(scope)) {
          if (!active || !navigator.onLine) break;
          const saved = await syncSale(sale.payload);
          if (!saved?.id) throw new Error("The server could not confirm this sale.");
          localStorage.removeItem(key);
          if (active) setLastSyncedSale(saved);
        }
      } catch (error) {
        if (active) setSyncError(error.message);
      } finally {
        if (active) {
          setQueued(pendingSales(scope));
          setSyncing(false);
        }
      }
    }

    const timer = window.setTimeout(() => {
      if (navigator.locks) void navigator.locks.request(scope + ":sync", sync);
      else void sync();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [online, queued.length, scope, syncError]);

  function saveCheckout(sale, expectedTotal = sale.total) {
    if (navigator.onLine) return recordSale(sale);
    const saved = queueCashSale(scope, sale, expectedTotal);
    setQueued(pendingSales(scope));
    return saved;
  }

  const canSellProducts = ["products", "both"].includes(
    businessSettings.offering,
  );
  const canSellServices = ["services", "both"].includes(
    businessSettings.offering,
  );
  const availableProducts = canSellProducts ? products : [];
  const availableServices = canSellServices ? services : [];
  const showServices = canSellServices && (!canSellProducts || checkoutType === "services");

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
    mpesaCode,
    setMpesaCode,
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
    onRecordSale: saveCheckout,
    draftScope: scope && scope + ":product",
  });

  useEffect(() => {
    if (completedSale || syncedReceipt || showServices) paymentDrawer.current?.close();
  }, [completedSale, syncedReceipt, showServices]);

  return (
    <section className="dashboard-panel sales-checkout-panel">
      <SalesHeader services={showServices} />
      {(!online || queued.length > 0 || lastSyncedSale) && (
        <section className="checkout-offline-status" aria-label="Offline checkout">
          {!online && <p role="status"><strong>Offline</strong> · Drafts stay on this device. Fully paid cash sales can be queued.</p>}
          {queued.length > 0 && (
            <>
              <strong>{syncing ? "Syncing pending sales…" : "Payment received · Sale pending"}</strong>
              <ul>{queued.map(({ key, sale }) => (
                <li key={key}>{formatCurrency(sale.total, businessSettings.currencySymbol)} · {new Date(sale.createdAt).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}
                  {sale.change > 0 && " · Change " + formatCurrency(sale.change, businessSettings.currencySymbol)}
                </li>
              ))}</ul>
            </>
          )}
          {syncError && (
            <div role="alert">
              <p>{syncError} Cash was already received. Review this sale before collecting again.</p>
              {online && <button type="button" className="sales-history-view-button" onClick={() => setSyncError("")}>Retry sync</button>}
            </div>
          )}
          {lastSyncedSale && <button type="button" className="sales-history-view-button" onClick={() => setSyncedReceipt(lastSyncedSale)}>View synced receipt</button>}
        </section>
      )}
      {canSellServices && (
        <section hidden={!showServices} aria-label="Services checkout">
          <AdvancedServiceCheckout
            services={availableServices}
            products={products}
            customers={customers}
            recordSale={saveCheckout}
            offline={!online}
            draftScope={scope && scope + ":service"}
            currency={businessSettings.currencySymbol}
          />
        </section>
      )}

      {canSellProducts && (
        <section hidden={showServices} aria-label="Products checkout">
          <div className="product-checkout-layout">
            <SalesLayout
              products={availableProducts}
              canSellProducts={canSellProducts}
              canSellServices={false}
              lineItems={lineItems}
              onAddLine={handleAddLine}
              onChangeLine={handleChangeLine}
              onRemoveLine={handleRemoveLine}
            />

            <div className="product-payment-launch">
              <div>
                <span><ShoppingBag size={17} aria-hidden="true" /> Current sale</span>
                <strong>{formatCurrency(cartTotal, businessSettings.currencySymbol)}</strong>
              </div>
              <button className="sales-history-view-button" type="button" aria-haspopup="dialog"
                onClick={() => paymentDrawer.current.showModal()}>
                Review &amp; pay <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
            <dialog className="product-checkout-drawer" ref={paymentDrawer} aria-label="Product checkout payment">
              <div className="product-drawer-toolbar">
                <button className="sales-history-view-button" type="button" aria-label="Close payment drawer"
                  onClick={() => paymentDrawer.current.close()}><X size={19} aria-hidden="true" /></button>
              </div>
              <div className="sales-cart-panel">
              <SalesCart
                cart={cart}
                offline={!online}
                total={cartTotal}
                discount={discount}
                onDiscountChange={workspaceBusiness?.posActions?.includes("discount") ? setDiscount : undefined}
                cashReceived={cashReceived}
                onCashReceivedChange={setCashReceived}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
                mpesaCode={mpesaCode}
                onMpesaCodeChange={setMpesaCode}
                customers={customers}
                selectedCustomerId={selectedCustomerId}
                onCustomerChange={setSelectedCustomerId}
                onCompleteSale={handleCompleteSale}
                checkoutError={checkoutError}
                isCompletingSale={isCompletingSale}
                currencySymbol={businessSettings.currencySymbol}
              />
              </div>
            </dialog>
          </div>
        </section>
      )}

      {syncedReceipt && <SalesReceipt sale={syncedReceipt} onClose={() => setSyncedReceipt(null)} />}
      {completedSale && (
        <SalesReceipt sale={completedSale} onClose={handleCloseReceipt} />
      )}
    </section>
  );
}

export default Sales;
