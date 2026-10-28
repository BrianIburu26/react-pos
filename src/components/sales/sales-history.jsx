import { useMemo, useState } from "react";
import { Eye, Search, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import usePosData from "../../contexts/use-pos-data";
import SalesReceipt from "./sales-components/sales-receipt";
import SalesDeleteDialog from "./sales-components/sales-delete-dialog";

function formatSaleDate(sale) {
  const date = sale.completedAt
    ? new Date(sale.completedAt)
    : new Date(sale.date + "T00:00:00");

  if (Number.isNaN(date.getTime())) return sale.date || "—";

  return date.toLocaleString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPaymentMethod(method) {
  if (!method) return "—";
  if (method.toLowerCase() === "mpesa") return "M-Pesa";
  return method.charAt(0).toUpperCase() + method.slice(1);
}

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

  function handleConfirmDelete() {
    if (!saleToDelete) return;
    deleteSale(saleToDelete);
    setSaleToDelete(null);
  }

  return (
    <section className="dashboard-panel sales-history-panel">
      <div className="dashboard-panel-heading sales-history-heading">
        <div>
          <h2>Sales history</h2>
          <p>Review completed checkouts, payment methods and receipts.</p>
        </div>

        <label className="sales-history-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search sales history"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search receipt, customer or item"
          />
        </label>
      </div>

      <div className="sales-history-summary">
        <span>{sales.length} completed sales</span>
        <strong>
          KSh{" "}
          {totalSales.toLocaleString("en-KE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </strong>
      </div>

      {filteredSales.length === 0 ? (
        <div className="sales-history-empty">
          <span aria-hidden="true">▤</span>
          <h3>{searchTerm ? "No matching sales" : "No sales recorded yet"}</h3>
          <p>
            {searchTerm
              ? "Try another receipt number, customer name or product."
              : "Completed checkouts will appear here."}
          </p>
          {!searchTerm && (
            <Link className="sales-history-checkout-link" to="/sales">
              Go to checkout
            </Link>
          )}
        </div>
      ) : (
        <div className="sales-history-table-wrap">
          <table className="sales-history-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Receipt</th>
                <th scope="col">Customer</th>
                <th scope="col">Items</th>
                <th scope="col">Payment</th>
                <th scope="col">Total</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map((sale) => (
                <tr
                  key={
                    sale.receiptNumber +
                    "-" +
                    (sale.completedAt || sale.date)
                  }
                >
                  <td>{formatSaleDate(sale)}</td>
                  <td>
                    <strong>{sale.receiptNumber}</strong>
                  </td>
                  <td>{sale.customerName || "Walk-in customer"}</td>
                  <td>{sale.items.length}</td>
                  <td>{formatPaymentMethod(sale.paymentMethod)}</td>
                  <td>
                    <strong>
                      KSh{" "}
                      {Number(sale.total || 0).toLocaleString("en-KE", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </strong>
                  </td>
                  <td>
                    <div className="sales-history-row-actions">
                      <button
                        className="sales-history-view-button"
                        type="button"
                        aria-label={"View receipt " + sale.receiptNumber}
                        onClick={() => setSaleToView(sale)}
                      >
                        <Eye size={15} aria-hidden="true" />
                        View
                      </button>
                      <button
                        className="sales-history-delete-button"
                        type="button"
                        aria-label={"Delete sale " + sale.receiptNumber}
                        onClick={() => setSaleToDelete(sale)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
