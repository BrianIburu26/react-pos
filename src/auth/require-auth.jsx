import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./auth-context.js";
import usePosData from "../contexts/use-pos-data.js";
import LoadingScreen from "../components/shared/loading-screen.jsx";
import WorkspaceAccessStatus from "./workspace-access-status.jsx";

function RequireAuth({ children, onSignOut }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const {
    workspaceStatus,
    workspaceBusiness,
    isWorkspaceLoading,
    dataError,
    refreshWorkspace,
  } = usePosData();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  if (isAuthLoading || (user && isWorkspaceLoading)) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!isAdminRoute && workspaceStatus === "not_started") {
    return <Navigate to="/business" replace />;
  }

  if (!isAdminRoute && workspaceStatus !== "approved") {
    return (
      <WorkspaceAccessStatus
        status={workspaceStatus}
        business={workspaceBusiness}
        errorMessage={dataError}
        onRetry={() => void refreshWorkspace()}
        onSignOut={onSignOut}
      />
    );
  }

  return children;
}

export default RequireAuth;
