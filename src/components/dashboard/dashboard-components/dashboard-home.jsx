import { useState } from "react";
import DashboardSummary from "./summary";
import DashboardProfit from "./dashboard-profit";
import DashboardInsights from "./dashboard-insights";
import DashboardWelcome from "./dashboard-welcome";
import DashboardQuickAccess from "./dashboard-quick-access";
import usePosData from "../../../contexts/use-pos-data";
import { getDashboardDateRange, getDashboardMetrics } from "../dashboard-data";

function getDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function DashboardHome({ username }) {
  const {
    sales,
    products,
    expenses,
    businessSettings,
    quickAccess,
    setQuickAccess,
  } = usePosData();
  const [dateRange, setDateRange] = useState("today");
  const [customStartDate, setCustomStartDate] = useState(() => {
    const start = new Date();
    start.setDate(start.getDate() - 6);
    return getDateInputValue(start);
  });
  const [customEndDate, setCustomEndDate] = useState(() =>
    getDateInputValue(new Date()),
  );

  const selectedRange = getDashboardDateRange({
    period: dateRange,
    startDate: customStartDate,
    endDate: customEndDate,
  });
  const metrics = getDashboardMetrics({
    sales,
    products,
    expenses,
    currencySymbol: businessSettings.currencySymbol,
    range: selectedRange,
  });

  function handleCustomStartDateChange(value) {
    setCustomStartDate(value);
    if (value && customEndDate && value > customEndDate) {
      setCustomEndDate(value);
    }
  }

  function handleCustomEndDateChange(value) {
    setCustomEndDate(value);
    if (value && customStartDate && value < customStartDate) {
      setCustomStartDate(value);
    }
  }

  return (
    <div className="dashboard-home tw:min-w-0 tw:text-brayo-ink">
      <DashboardWelcome
        username={username}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        customStartDate={customStartDate}
        customEndDate={customEndDate}
        onCustomStartDateChange={handleCustomStartDateChange}
        onCustomEndDateChange={handleCustomEndDateChange}
      />
      <DashboardSummary cards={metrics.cards} />
      <DashboardProfit
        items={metrics.profitItems}
        rangeLabel={selectedRange.label}
      />
      <DashboardQuickAccess
        quickAccess={quickAccess}
        onChangeQuickAccess={setQuickAccess}
      />
      <DashboardInsights
        sales={metrics.filteredSales}
        trend={metrics.trend}
        payments={metrics.payments}
        totalSales={metrics.grossSales}
        rangeLabel={selectedRange.label}
        currencySymbol={businessSettings.currencySymbol}
      />
    </div>
  );
}

export default DashboardHome;
