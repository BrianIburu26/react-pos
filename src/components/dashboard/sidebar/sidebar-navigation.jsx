import { ChevronRight } from "lucide-react";
import dashboardNavigation from "../dashboard-navigation";
import usePosData from "../../../contexts/use-pos-data";

function SidebarNavigation({ activeItem, onNavigate, isPlatformAdmin, isAdminRoute }) {
  const { businessSettings, workspaceBusiness } = usePosData();
  const offersServices = ["services", "both"].includes(
    businessSettings.offering,
  );

  const adminOnly = isPlatformAdmin || isAdminRoute;
  const canManageTeam = ["owner", "admin"].includes(workspaceBusiness?.role);
  const visibleNavigation = dashboardNavigation
    .filter((item) => adminOnly
      ? item.id === "platform-admin"
      : item.id !== "platform-admin" && (item.id !== "team-access" || canManageTeam))
    .map((item) => {
    if (item.id !== "inventory" || !item.children) {
      return item;
    }

    return {
      ...item,
      children: item.children.filter(
        (child) => (!child.requiresServices || offersServices) &&
          (!child.requiresWorkspaceManager || canManageTeam),
      ),
    };
  });

  return (
    <>
      <p className="dashboard-section-label">{adminOnly ? "ADMINISTRATION" : "WORKSPACE"}</p>

      <nav className="dashboard-nav" aria-label="Main navigation">
        {visibleNavigation.map(({ id, label, Icon, path, children }) => {
          const isActive =
            activeItem === id ||
            children?.some((child) => child.id === activeItem);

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
                <div className="dashboard-nav-submenu">
                  {children.map((child) => (
                    <button
                      className={
                        "dashboard-nav-subitem" +
                        (activeItem === child.id ? " active" : "")
                      }
                      key={child.id}
                      type="button"
                      aria-current={
                        activeItem === child.id ? "page" : undefined
                      }
                      onClick={() => onNavigate(child.path)}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </>
  );
}

export default SidebarNavigation;
