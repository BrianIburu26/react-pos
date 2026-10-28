import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getAdminAccess } from "../api/admin.js";
import LoadingScreen from "../components/shared/loading-screen.jsx";

function RequirePlatformAdmin({ children }) {
  const [access, setAccess] = useState("checking");

  useEffect(() => {
    let isCurrent = true;

    getAdminAccess()
      .then((result) => {
        if (isCurrent) {
          setAccess(result.isPlatformAdmin ? "allowed" : "denied");
        }
      })
      .catch(() => {
        if (isCurrent) setAccess("denied");
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  if (access === "checking") return <LoadingScreen />;
  if (access === "denied") return <Navigate to="/dashboard" replace />;

  return children;
}

export default RequirePlatformAdmin;
