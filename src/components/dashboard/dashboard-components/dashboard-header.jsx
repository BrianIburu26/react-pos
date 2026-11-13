import { Link, useLocation } from "react-router-dom";
import { useId, useRef, useState } from "react";
import {
  Bell,
  BellRing,
  ChevronDown,
  LogOut,
  Settings,
  PanelLeftOpen,
  PanelLeftClose,
} from "lucide-react";
import ThemeSwitcher from "../../shared/theme-switcher.jsx";

function CloseoutNotifications({ notice }) {
  const location = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const trigger = useRef(null);
  const panelId = useId();
  const open = openAt === location.key;
  const count = notice.count ?? 0;

  return (
    <div className="dashboard-account-control dashboard-notifications"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpenAt(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpenAt(null);
          trigger.current?.focus();
        }
      }}
    >
      <button ref={trigger} className="dashboard-notification-trigger" type="button"
        aria-label={count ? `Notifications, ${count} closeouts awaiting verification` : "Notifications"}
        aria-controls={panelId} aria-expanded={open}
        onClick={() => setOpenAt(open ? null : location.key)}
      >
        <Bell size={19} aria-hidden="true" />
        {count > 0 && <span className="dashboard-notification-count" aria-hidden="true">{count > 99 ? "99+" : count}</span>}
      </button>
      {open && (
        <section id={panelId} className="dashboard-account-dropdown dashboard-notification-panel" aria-label="Notifications">
          <strong>Notifications</strong>
          <p role="status">{notice.unavailable ? "Could not load closeout messages. Retrying shortly." : notice.count == null ? "Checking for closeouts…" : count
            ? `${count} team closeout${count === 1 ? "" : "s"} awaiting verification`
            : "No closeout messages."}</p>
          {count > 0 && (
            <Link className="sales-history-view-button" to={"/sales/closeout/reconciliation?day=" + notice.latest}
              onClick={() => setOpenAt(null)}>
              Review latest closeout
            </Link>
          )}
        </section>
      )}
    </div>
  );
}

function DashboardHeader({
  username,
  closeoutNotice,
  isSidebarOpen,
  isSidebarCollapsed,
  onOpenSidebar,
  onToggleSidebar,
  theme,
  onThemeChange,
  isPlatformAdmin,
  onOpenProjectInbox,
  onOpenSettings,
  onSignOut,
}) {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountTrigger = useRef(null);
  const accountMenuId = useId();

  function closeAccountMenu() {
    setAccountOpen(false);
    accountTrigger.current?.focus();
  }

  const firstName = username?.trim().split(/\s+/)[0] || "there";
  const initial = firstName.charAt(0).toUpperCase();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <header className="dashboard-topbar">
      <div className="dashboard-topbar-controls">
        <button
          className="dashboard-mobile-menu"
          type="button"
          aria-controls="main-navigation"
          aria-expanded={isSidebarOpen}
          aria-label="Open navigation"
          onClick={onOpenSidebar}
        >
          <PanelLeftOpen aria-hidden="true" />
        </button>

        <button
          className="dashboard-desktop-toggle"
          type="button"
          aria-controls="main-navigation"
          aria-expanded={!isSidebarCollapsed}
          aria-label={
            isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggleSidebar}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen aria-hidden="true" />
          ) : (
            <PanelLeftClose aria-hidden="true" />
          )}
        </button>
      </div>

      <strong className="dashboard-topbar-title">Counter POS</strong>

      <div className="tw:col-span-2 tw:flex tw:items-center tw:justify-end tw:gap-2">
        <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} />
        {closeoutNotice && <CloseoutNotifications notice={closeoutNotice} />}

        {isPlatformAdmin && (
          <button
            className="tw:inline-flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-lg tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-3 tw:text-sm tw:font-semibold tw:text-brayo-ink tw:hover:bg-brayo-page tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-brayo-primary"
            type="button"
            onClick={onOpenProjectInbox}
          >
            <BellRing size={16} aria-hidden="true" />
            <span className="tw:hidden tw:md:inline">Project inbox</span>
          </button>
        )}

        <div
          className="dashboard-account-control"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false);
          }}
          onKeyDown={(event) => {
            if (accountOpen && event.key === "Escape") {
              event.stopPropagation();
              closeAccountMenu();
            }
          }}
        >
          <button
            ref={accountTrigger}
            type="button"
            aria-label="Account options"
            aria-expanded={accountOpen}
            aria-controls={accountMenuId}
            onClick={() => setAccountOpen((open) => !open)}
            className="dashboard-topbar-account tw:flex tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-solid tw:border-brayo-border tw:bg-brayo-surface tw:px-2 tw:py-1.5">
            <span className="tw:grid tw:size-8 tw:place-items-center tw:rounded-lg tw:bg-brayo-primary tw:text-xs tw:font-bold tw:text-white" aria-hidden="true">{initial}</span>
            <span className="tw:hidden tw:min-w-0 tw:sm:grid">
              <small className="tw:text-[11px] tw:font-medium tw:text-brayo-muted">{greeting}</small>
              <strong className="tw:max-w-28 tw:truncate tw:text-sm tw:text-brayo-ink">{firstName}</strong>
            </span>
            {isPlatformAdmin && <span className="tw:hidden tw:rounded-full tw:bg-[color-mix(in_srgb,var(--pos-teal)_12%,var(--pos-surface))] tw:px-2 tw:py-0.5 tw:text-[10px] tw:font-bold tw:text-[var(--pos-teal-dark)] tw:lg:inline">Admin</span>}
            <ChevronDown className="dashboard-account-chevron" size={15} aria-hidden="true" />
          </button>
          {accountOpen && (
            <div id={accountMenuId} className="dashboard-account-dropdown" role="group" aria-label="Account actions">
              <strong>{username || "Account"}</strong>
              {onOpenSettings && (
                <button type="button" onClick={() => {
                  closeAccountMenu();
                  onOpenSettings();
                }}>
                  <Settings size={17} aria-hidden="true" /> Settings
                </button>
              )}
              <button className="dashboard-account-signout" type="button" onClick={() => {
                closeAccountMenu();
                void onSignOut();
              }}>
                <LogOut size={17} aria-hidden="true" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
