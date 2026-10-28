import { Eye, Trash2 } from "lucide-react";
import { formatPaymentMethod, formatSaleDate } from "./sales-history-formatters";

function SalesHistoryTable({ sales, onViewReceipt, onDeleteSale }) {
  return (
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
          {sales.map((sale) => (
            <tr
              key={sale.receiptNumber + "-" + (sale.completedAt || sale.date)}
            >
              <td>{formatSaleDate(sale)}</td>
              <td><strong>{sale.receiptNumber}</strong></td>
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
                    onClick={() => onViewReceipt(sale)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    View
                  </button>
                  <button
                    className="sales-history-delete-button"
                    type="button"
                    aria-label={"Delete sale " + sale.receiptNumber}
                    onClick={() => onDeleteSale(sale)}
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
  );
}

export default SalesHistoryTable;
