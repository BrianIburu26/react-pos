import { lazy, Suspense } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { submitBusinessApplication } from "../api/business-applications.js";
import RequireAuth from "../auth/require-auth.jsx";
import RequirePlatformAdmin from "../auth/require-platform-admin.jsx";
import { useAuth } from "../auth/auth-context.js";
import { dashboardPages } from "../components/dashboard/dashboard-navigation.js";
import LandingPage from "../components/landing-page/landing-page.jsx";
import LoadingScreen from "../components/shared/loading-screen.jsx";
import PrivacyPage from "../privacy.jsx";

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
  () => import("../components/auth/sign-in.jsx"),
);
const BusinessSetup = lazyWithLoadingDelay(
  () => import("../components/business-setup/business-setup.jsx"),
);
const Dashboard = lazyWithLoadingDelay(
  () => import("../components/dashboard/dashboard.jsx"),
);

const InvitationAccept = lazyWithLoadingDelay(
  () => import("../components/auth/invitation-accept.jsx"),
);

export default function AppRoutes({
  theme,
  setTheme,
  handleSignIn,
  handleSignOut,
  isSigningIn,
}) {
  const navigate = useNavigate();
  const { user, signUp } = useAuth();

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

  const businessSetup = (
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

  return (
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
              isSigningIn={isSigningIn}
              onCreateAccount={() => navigate("/register")}
            />
          }
        />

        <Route path="/register" element={businessSetup} />
        <Route path="/business" element={businessSetup} />

        {dashboardPages.map(({ path }) => (
          <Route
            key={path}
            path={path}
            element={
              <RequireAuth onSignOut={handleSignOut}>
                {path.startsWith("/admin") ? (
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
  );
}
