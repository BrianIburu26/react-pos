import { ChevronRight } from "lucide-react";
import dashboardNavigation from "../dashboard-navigation";
import usePosData from "../../../contexts/use-pos-data";

function isActivePage(item, activeItem) {
  return item.id === activeItem || Boolean(item.children?.some((child) => isActivePage(child, activeItem)));
}

function SidebarSubmenu({ items, activeItem, onNavigate }) {
  return (
    <div className="dashboard-nav-submenu">
      {items.map((item) => {
        const active = isActivePage(item, activeItem);
        return (
          <div className="dashboard-nav-subgroup" key={item.id}>
            <button
              className={"dashboard-nav-subitem" + (active ? " active" : "")}
              type="button"
              aria-current={activeItem === item.id ? "page" : undefined}
              aria-expanded={item.children ? active : undefined}
              onClick={() => onNavigate(item.path)}
            >
              {item.label}
              {item.children && <ChevronRight size={14} aria-hidden="true" />}
            </button>
            {item.children && active && (
              <SidebarSubmenu items={item.children} activeItem={activeItem} onNavigate={onNavigate} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function SidebarNavigation({ activeItem, onNavigate, isPlatformAdmin, isAdminRoute }) {
  const { businessSettings, workspaceBusiness } = usePosData();
  const offersServices = ["services", "both"].includes(
    businessSettings.offering,
  );

  const offersProducts = ["products", "both"].includes(businessSettings.offering);

  function filterOfferings(item) {
    if (!item.children) return item;
    const children = item.children
      .filter((child) => (!child.requiresServices || offersServices) &&
        (!child.requiresProducts || offersProducts) &&
        (!child.requiresManager || canManageTeam))
      .map(filterOfferings);
    const path = item.id === "sales-checkout" ? children[0]?.path ?? item.path : item.path;
    return { ...item, path, children };
  }

  const adminOnly = isPlatformAdmin || isAdminRoute;
  const canManageTeam = ["owner", "admin"].includes(workspaceBusiness?.role);
  const visibleNavigation = dashboardNavigation
    .filter((item) => adminOnly
      ? item.id === "platform-admin"
      : item.id !== "platform-admin" && (item.id !== "team-access" || canManageTeam))
    .map(filterOfferings);

  return (
    <>
      <p className="dashboard-section-label">{adminOnly ? "ADMINISTRATION" : "WORKSPACE"}</p>

      <nav className="dashboard-nav" aria-label="Main navigation">
        {visibleNavigation.map(({ id, label, Icon, path, children }) => {
          const isActive = isActivePage({ id, children }, activeItem);

          return (
            <div className="dashboard-nav-group" key={id}>
              <button
                type="button"
                aria-label={label}
                aria-current={activeItem === id ? "page" : undefined}
                aria-expanded={children ? isActive : undefined}
                data-tooltip={label}
                className={"dashboard-nav-item" + (isActive ? " active" : "")}
                onClick={() => onNavigate(path)}
              >
                <span className="dashboard-nav-icon">
                  <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>{label}</span>
                {children && (
                  <span className="dashboard-nav-chevron" aria-hidden="true">
                    <ChevronRight size={16} />
                  </span>
                )}
              </button>

              {children && isActive && (
                <SidebarSubmenu items={children} activeItem={activeItem} onNavigate={onNavigate} />
              )}
            </div>
          );
        })}
      </nav>
    </>
  );
}

export default SidebarNavigation;
