import { CalendarDays, ChevronDown } from "lucide-react";

function DashboardWelcome({
  username,
  dateRange,
  onDateRangeChange,
  customStartDate,
  customEndDate,
  onCustomStartDateChange,
  onCustomEndDateChange,
}) {
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
        ? "Good afternoon"
        : "Good evening";

  return (
    <section className="dashboard-welcome">
      <div>
        <p className="dashboard-eyebrow">YOUR BUSINESS AT A GLANCE</p>
        <h1>
          {greeting}, {username} <span aria-hidden="true">👋</span>
        </h1>
        <p>Sales, stock and customers in one place.</p>
      </div>

      <div className="dashboard-date">
        <div className="dashboard-date-label">
          <CalendarDays size={15} aria-hidden="true" />
          <label htmlFor="dashboard-date-range">Date range</label>
        </div>

        <div className="dashboard-date-select-wrap">
          <select
            id="dashboard-date-range"
            className="dashboard-date-select"
            value={dateRange}
            onChange={(event) => onDateRangeChange(event.target.value)}
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7">Last 7 days</option>
            <option value="thisMonth">This month</option>
            <option value="custom">Custom range</option>
          </select>
          <ChevronDown
            className="dashboard-date-chevron"
            size={17}
            aria-hidden="true"
          />
        </div>

        {dateRange === "custom" && (
          <div className="dashboard-custom-range">
            <label className="dashboard-date-field">
              <span>From</span>
              <input
                type="date"
                aria-label="Start date"
                value={customStartDate}
                max={customEndDate}
                onChange={(event) =>
                  onCustomStartDateChange(event.target.value)
                }
              />
            </label>
            <label className="dashboard-date-field">
              <span>To</span>
              <input
                type="date"
                aria-label="End date"
                value={customEndDate}
                min={customStartDate}
                onChange={(event) => onCustomEndDateChange(event.target.value)}
              />
            </label>
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardWelcome;
