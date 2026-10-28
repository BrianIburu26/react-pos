const groupingOptions = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const periodOptions = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this-week", label: "This week" },
  { value: "last-7-days", label: "Last 7 days" },
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "this-year", label: "This year" },
  { value: "custom", label: "Custom range" },
];

function ReportsFilters({
  grouping,
  onGroupingChange,
  period,
  onPeriodChange,
  dateRange,
  onDateChange,
}) {
  return (
    <section className="reports-filter-panel" aria-label="Report filters">
      <fieldset className="reports-group-filter">
        <legend>Group by</legend>
        <div className="reports-segmented-control">
          {groupingOptions.map((option) => (
            <button
              className={grouping === option.value ? "active" : ""}
              key={option.value}
              type="button"
              aria-pressed={grouping === option.value}
              onClick={() => onGroupingChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="reports-filter-control">
        <span>Period</span>
        <select
          value={period}
          onChange={(event) => onPeriodChange(event.target.value)}
        >
          {periodOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="reports-filter-control">
        <span>From</span>
        <input
          type="date"
          value={dateRange.from}
          max={dateRange.to}
          onChange={(event) => onDateChange("from", event.target.value)}
        />
      </label>

      <label className="reports-filter-control">
        <span>To</span>
        <input
          type="date"
          value={dateRange.to}
          min={dateRange.from}
          onChange={(event) => onDateChange("to", event.target.value)}
        />
      </label>
    </section>
  );
}

export default ReportsFilters;
