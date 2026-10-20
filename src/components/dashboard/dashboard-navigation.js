export const navigation = {
    const navigate = useNavigate();
  const location = useLocation();

  const activeSection =
    location.pathname === "/inventory" ? "inventory" : "dashboard";

  function handleNavigate(section) {
    const routes = {
      dashboard: "/dashboard",
      inventory: "/inventory",
    };

    if (routes[section]) {
      navigate(routes[section]);
    }
  }
}