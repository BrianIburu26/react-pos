import { CalendarDays } from "lucide-react";

function ReportsHeading({ rangeDescription }) {
  return (
    <header className="reports-heading">
      <div>
        <p className="reports-eyebrow">BUSINESS PERFORMANCE</p>
        <h2>Reports</h2>
        <p>See how your business is doing by day, week, month, or year.</p>
      </div>
      <span className="reports-current-range">
        <CalendarDays size={16} aria-hidden="true" />
        {rangeDescription}
      </span>
    </header>
  );
}

export default ReportsHeading;
