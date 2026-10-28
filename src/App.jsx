import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { dashboardPages } from "./components/dashboard/dashboard-navigation.js";
import { PosDataProvider } from "./contexts/pos-data-provider";
import LoadingScreen from "./components/shared/loading-screen";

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

const LandingPage = lazyWithLoadingDelay(
  () => import("./components/landing-page/landing-page.jsx"),
);
const SignIn = lazyWithLoadingDelay(
  () => import("./components/auth/sign-in.jsx"),
);
const AccountRegistration = lazyWithLoadingDelay(
  () => import("./components/auth/registration.jsx"),
);
const BusinessSetup = lazyWithLoadingDelay(
  () => import("./components/business-setup/business-setup.jsx"),
);
const Dashboard = lazyWithLoadingDelay(
  () => import("./components/dashboard/dashboard.jsx"),
);
const PrivacyPage = lazyWithLoadingDelay(() => import("./privacy.jsx"));

function App() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = window.localStorage.getItem("pos-theme");
      return ["system", "light", "dark"].includes(savedTheme)
        ? savedTheme
        : "system";
    } catch {
      return "system";
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("pos-theme", theme);
    } catch {
      // The selected theme still works for this visit if storage is unavailable.
    }
  }, [theme]);

  return (
    <PosDataProvider>
      <main className="app-shell" data-theme={theme}>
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
                  onCreateAccount={() => navigate("/register")}
                />
              }
            />

            <Route
              path="/register"
              element={
                <AccountRegistration
                  theme={theme}
                  onThemeChange={setTheme}
                  onSignIn={() => navigate("/login")}
                  onRegistrationComplete={(account) =>
                    navigate("/business", { state: { account } })
                  }
                />
              }
            />

            <Route
              path="/business"
              element={
                <BusinessSetup theme={theme} onThemeChange={setTheme} />
              }
            />

            {dashboardPages.map(({ path }) => (
              <Route
                key={path}
                path={path}
                element={<Dashboard theme={theme} onThemeChange={setTheme} />}
              />
            ))}

            <Route
              path="/privacy"
              element={
                <PrivacyPage theme={theme} onThemeChange={setTheme} />
              }
            />
          </Routes>
        </Suspense>
      </main>
    </PosDataProvider>
  );
}

export default App;