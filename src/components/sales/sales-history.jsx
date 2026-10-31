import { useMemo, useState } from "react";
import usePosData from "../../contexts/use-pos-data";
import SalesDeleteDialog from "./sales-components/sales-delete-dialog";
import SalesHistoryEmptyState from "./sales-components/sales-history-empty-state";
import SalesHistoryHeader from "./sales-components/sales-history-header";
import SalesHistorySummary from "./sales-components/sales-history-summary";
import SalesHistoryTable from "./sales-components/sales-history-table";
import SalesReceipt from "./sales-components/sales-receipt";
import DataExchangeTools from "../data-exchange/data-exchange-tools";

function SalesHistory() {
  const { sales, businessSettings, deleteSale } = usePosData();
  const [searchTerm, setSearchTerm] = useState("");
  const [saleToView, setSaleToView] = useState(null);
  const [saleToDelete, setSaleToDelete] = useState(null);

  const filteredSales = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return sales;

    return sales.filter((sale) => {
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
  }, [sales, searchTerm]);

  const totalSales = sales.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0,
  );

  async function handleConfirmDelete() {
    if (!saleToDelete) return;
    const removed = await deleteSale(saleToDelete);
    if (!removed) return;
    setSaleToDelete(null);
  }

  return (
    <section className="dashboard-panel sales-history-panel">
      <SalesHistoryHeader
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
      <SalesHistorySummary
        saleCount={sales.length}
        totalSales={totalSales}
        currencySymbol={businessSettings.currencySymbol}
      />

      {filteredSales.length === 0 ? (
        <SalesHistoryEmptyState searchTerm={searchTerm} />
      ) : (
        <SalesHistoryTable
          sales={filteredSales}
          currencySymbol={businessSettings.currencySymbol}
          onViewReceipt={setSaleToView}
          onDeleteSale={setSaleToDelete}
        />
      )}

      {saleToView && (
        <SalesReceipt
          sale={saleToView}
          businessSettings={businessSettings}
          onClose={() => setSaleToView(null)}
        />
      )}
      {saleToDelete && (
        <SalesDeleteDialog
          sale={saleToDelete}
          onCancel={() => setSaleToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default SalesHistory;
