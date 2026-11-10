import { useLocation, useNavigate } from "react-router-dom";
import { getAdminAccess } from "../api/admin.js";
import { useAuth } from "../auth/auth-context.js";
import {
  clearPendingBusinessSetup,
  readPendingBusinessSetup,
} from "../components/business-setup/business-setup-storage.js";

const signInMessages = {
  pending: "Signing in…",
  success: "Signed in. Welcome back!",
  failure: "We couldn’t sign you in. Please try again.",
};

const signOutMessages = {
  pending: "Signing out…",
  success: "You’re signed out.",
  failure: "We couldn’t sign you out. Please try again.",
};

export default function useAuthActions(runAction) {
  const { signIn, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSignIn(credentials) {
    const signedIn = await runAction(signInMessages, () => signIn(credentials));
    if (!signedIn) return;

    try {
      const adminAccess = await getAdminAccess();
      if (adminAccess.isPlatformAdmin) {
        clearPendingBusinessSetup();
        navigate("/admin", { replace: true });
        return;
      }
    } catch {
      // Continue with the normal workspace flow if the admin check is unavailable.
    }

    const pendingBusinessDetails =
      location.state?.businessDetails ?? readPendingBusinessSetup();
    const returnTo =
      location.state?.from ??
      (pendingBusinessDetails ? "/business" : undefined);
    const safeReturnTo =
      typeof returnTo === "string" &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//") &&
      returnTo !== "/login"
        ? returnTo
        : "/dashboard";

    if (pendingBusinessDetails) {
      clearPendingBusinessSetup();
    }

    navigate(safeReturnTo, {
      replace: true,
      state:
        safeReturnTo === "/business" && pendingBusinessDetails
          ? { businessDetails: pendingBusinessDetails }
          : undefined,
    });
  }

  async function handleSignOut() {
    const signedOut = await runAction(signOutMessages, signOut);
    if (signedOut) navigate("/login", { replace: true });
  }

  return { handleSignIn, handleSignOut };
}
