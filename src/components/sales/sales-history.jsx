import { ListFilter, Wallet } from "lucide-react";
import { formatCurrency } from "../../format-currency.js";
import { useMemo, useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import SaleReturnDialog from "./sales-components/sale-return-dialog";
import SalesHistoryEmptyState from "./sales-components/sales-history-empty-state";
import SalesHistoryHeader from "./sales-components/sales-history-header";
import SalesHistorySummary from "./sales-components/sales-history-summary";
import SalesHistoryTable from "./sales-components/sales-history-table";
import SalesReceipt from "./sales-components/sales-receipt";
import DataExchangeTools from "../data-exchange/data-exchange-tools";

function SalesHistory({ invoicesOnly = false }) {
  const { sales, businessSettings, recordRefund, workspaceBusiness, updateServiceCheckout, updateInvoiceTerms } = usePosData();
  const [balanceFilter, setBalanceFilter] = useState("all");
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi" }).format(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [saleToView, setSaleToView] = useState(null);
  const [returnAction, setReturnAction] = useState(null);

  const filteredSales = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const records = invoicesOnly
      ? sales.filter((sale) => sale.customerId && (sale.amountPaid < sale.total ||
        sale.invoicePayments?.length || sale.serviceCheckout?.request.amountPaid < sale.total))
      : sales;
    return records.filter((sale) => {
      if (invoicesOnly && balanceFilter !== "all") {
        const open = sale.amountPaid < sale.total;
        const due = sale.invoiceDueDate;
        if (balanceFilter === "paid" && open) return false;
        if (balanceFilter === "open" && !open) return false;
        if (balanceFilter === "today" && (!open || due !== today)) return false;
        if (balanceFilter === "overdue" && (!open || !due || due >= today)) return false;
      }
      if (!query) return true;
      const searchable = [
        sale.receiptNumber,
        sale.customerName,
        sale.paymentMethod,
        ...sale.items.map((item) => item.name),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(query);
    });
  }, [balanceFilter, invoicesOnly, sales, searchTerm, today]);

  const totalSales = sales.reduce(
    (sum, sale) => sum + Number(sale.total || 0) - (sale.refunds ?? []).reduce((total, refund) => total + Number(refund.amount), 0),
    0,
  );

  return (
    <section className={invoicesOnly ? "dashboard-panel sales-history-panel invoice-overview" : "dashboard-panel sales-history-panel"}>
      {invoicesOnly && (
        <div className="invoice-balance-heading">
          <div>
            <small className="invoice-overview-eyebrow">CUSTOMER ACCOUNTS</small>
            <h2>Invoices &amp; Balances</h2>
            <p>Track outstanding balances and follow up on payments.</p>
            <div className="invoice-outstanding"><span className="invoice-wallet"><Wallet size={19} aria-hidden="true" /></span><span><small>Total outstanding</small><strong>{formatCurrency(
              sales.reduce((sum, sale) => sum + (sale.customerId ? Math.max(0, sale.total - sale.amountPaid) : 0), 0),
              businessSettings.currencySymbol,
            )}</strong></span></div>
          </div>
          <label><span><ListFilter size={15} aria-hidden="true" /> Balance status</span>
            <select value={balanceFilter} onChange={(event) => setBalanceFilter(event.target.value)}>
              <option value="all">All invoices</option>
              <option value="open">Unpaid or partial</option>
              <option value="today">Due today</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
            </select>
          </label>
        </div>
      )}
      <SalesHistoryHeader
        invoicesOnly={invoicesOnly}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        exchangeTools={
          <DataExchangeTools
            entity="sales"
            records={filteredSales}
            businessName={businessSettings.businessName}
            currencySymbol={businessSettings.currencySymbol}
            compact
          />
        }
      />
      {!invoicesOnly && <SalesHistorySummary
        saleCount={sales.length}
        totalSales={totalSales}
        currencySymbol={businessSettings.currencySymbol}
      />}

      {filteredSales.length === 0 ? (
        invoicesOnly ? <p className="invoice-ledger-empty">No invoices match this search or filter.</p> : <SalesHistoryEmptyState searchTerm={searchTerm} />
      ) : (
        <SalesHistoryTable
          sales={filteredSales}
          currencySymbol={businessSettings.currencySymbol}
          onViewReceipt={setSaleToView}
          onReturn={!invoicesOnly && workspaceBusiness?.posActions?.includes("refund") ? (sale) => setReturnAction({ sale, voidSale: false }) : undefined}
          onVoid={!invoicesOnly && workspaceBusiness?.posActions?.includes("void") ? (sale) => setReturnAction({ sale, voidSale: true }) : undefined}
          onUpdateService={updateServiceCheckout}
          onUpdateTerms={invoicesOnly ? updateInvoiceTerms : undefined}
          today={today}
        />
      )}

      {saleToView && (
        <SalesReceipt
          sale={saleToView}
          businessSettings={businessSettings}
          onClose={() => setSaleToView(null)}
        />
      )}
      {returnAction && (
        <SaleReturnDialog
          sale={returnAction.sale}
          voidSale={returnAction.voidSale}
          currencySymbol={businessSettings.currencySymbol}
          onSave={recordRefund}
          onClose={() => setReturnAction(null)}
        />
      )}
    </section>
  );
}

export default SalesHistory;
