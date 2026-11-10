import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from "react";
import LandingPage from "./components/landing-page/landing-page.jsx";
import PrivacyPage from "./privacy.jsx";
import SeoMeta from "./components/seo/seo-meta.jsx";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { dashboardPages } from "./components/dashboard/dashboard-navigation.js";
import { PosDataProvider } from "./contexts/pos-data-provider";
import LoadingScreen from "./components/shared/loading-screen";
import RequireAuth from "./auth/require-auth.jsx";
import RequirePlatformAdmin from "./auth/require-platform-admin.jsx";
import { useAuth } from "./auth/auth-context.js";
import { submitBusinessApplication } from "./api/business-applications.js";
import { getAdminAccess } from "./api/admin.js";
import IdleSessionTimeout from "./auth/idle-session-timeout.jsx";
import {
  clearPendingBusinessSetup,
  readPendingBusinessSetup,
} from "./components/business-setup/business-setup-storage.js";

const LOADING_SCREEN_DELAY_MS = 2000;

function lazyWithLoadingDelay(importPage) {
  return lazy(() =>
    Promise.all([
      importPage(),
      new Promise((resolve) =>
        window.setTimeout(resolve, LOADING_SCREEN_DELAY_MS),
      ),
    ]).then(([pageModule]) => pageModule),
  );
}


const SignIn = lazyWithLoadingDelay(
  () => import("./components/auth/sign-in.jsx"),
);
const BusinessSetup = lazyWithLoadingDelay(
  () => import("./components/business-setup/business-setup.jsx"),
);
const Dashboard = lazyWithLoadingDelay(
  () => import("./components/dashboard/dashboard.jsx"),
);

const InvitationAccept = lazyWithLoadingDelay(
  () => import("./components/auth/invitation-accept.jsx"),
);

const DEVICE_THEME_QUERY = "(prefers-color-scheme: dark)";

function subscribeToDeviceTheme(onChange) {
  const media = window.matchMedia(DEVICE_THEME_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getDeviceTheme() {
  return window.matchMedia(DEVICE_THEME_QUERY).matches ? "dark" : "light";
}

function getServerTheme() {
  return "system";
}

function readThemePreference() {
  try {
    const saved = window.localStorage.getItem("pos-theme");
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signIn, signUp, signOut } = useAuth();
  const isPreRenderedPublicPage =
    typeof window !== "undefined" &&
    document.getElementById("root")?.dataset.prerendered === "true" &&
    ["/", "/privacy"].includes(window.location.pathname);

  const deviceTheme = useSyncExternalStore(subscribeToDeviceTheme, getDeviceTheme, getServerTheme);
  const [themePreference, setTheme] = useState(() =>
    isPreRenderedPublicPage ? null : readThemePreference(),
  );
  const [isThemeReady, setIsThemeReady] = useState(!isPreRenderedPublicPage);
  const theme = themePreference ?? deviceTheme;

  useEffect(() => {
    if (isThemeReady) return;
    setTheme(readThemePreference());
    setIsThemeReady(true);
  }, [isThemeReady]);

  useEffect(() => {
    if (!isThemeReady || themePreference === null) return;
    try {
      window.localStorage.setItem("pos-theme", themePreference);
    } catch {
      // The selected theme still works for this visit.
    }
  }, [isThemeReady, themePreference]);

  const username =
    user?.user_metadata?.username ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "User";

  const dashboard = (
    <Dashboard
      theme={theme}
      onThemeChange={setTheme}
      user={user}
      username={username}
      onSignOut={handleSignOut}
    />
  );

  async function handleSignIn(credentials) {
    await signIn(credentials);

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
      location.state?.from ?? (pendingBusinessDetails ? "/business" : undefined);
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
    await signOut();
    navigate("/login", { replace: true });
  }

  function renderBusinessSetup() {
    return (
      <BusinessSetup
        theme={theme}
        onThemeChange={setTheme}
        existingUser={user}
        onCreateAccount={signUp}
        onSubmitApplication={submitBusinessApplication}
        onSignOut={handleSignOut}
        onContinueToSignIn={() =>
          navigate("/login", { state: { from: "/business" } })
        }
      />
    );
  }

  return (
    <PosDataProvider key={user?.id ?? "anonymous"}>
      <main className="app-shell" data-theme={theme}>
        <SeoMeta />
        {user && <IdleSessionTimeout />}
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route
              path="/"
              element={<LandingPage theme={theme} onThemeChange={setTheme} />}
            />

            <Route
              path="/login"
              element={
                <SignIn
                  theme={theme}
                  onThemeChange={setTheme}
                  onSignIn={handleSignIn}
                  onCreateAccount={() => navigate("/register")}
                />
              }
            />

            <Route path="/register" element={renderBusinessSetup()} />
            <Route path="/business" element={renderBusinessSetup()} />

            {dashboardPages.map(({ path }) => (
              <Route
                key={path}
                path={path}
                element={
                  <RequireAuth>
                    {path === "/admin" ? (
                      <RequirePlatformAdmin>{dashboard}</RequirePlatformAdmin>
                    ) : (
                      dashboard
                    )}
                  </RequireAuth>
                }
              />
            ))}

            <Route path="/invite/accept" element={<InvitationAccept />} />

            <Route
              path="/privacy"
              element={<PrivacyPage theme={theme} onThemeChange={setTheme} />}
            />
          </Routes>
        </Suspense>
      </main>
    </PosDataProvider>
  );
}

export default App;
