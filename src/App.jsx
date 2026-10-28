import { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import LandingPage from "./components/landing-page/landing-page.jsx";
import SignIn from "./components/auth/sign-in.jsx";
import AccountRegistration from "./components/auth/registration.jsx";
import BusinessSetup from "./components/business-setup/business-setup.jsx";
import Dashboard from "./components/dashboard/dashboard.jsx";
import dashboardNavigation from "./components/dashboard/dashboard-navigation.js";
import PrivacyPage from "./privacy.jsx";
import { PosDataProvider } from "./contexts/pos-data-provider";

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
          element={<BusinessSetup theme={theme} onThemeChange={setTheme} />}
        />

        {dashboardNavigation.map(({ path }) => (
          <Route
            key={path}
            path={path}
            element={<Dashboard theme={theme} onThemeChange={setTheme} />}
          />
        ))}

        <Route
          path="/privacy"
          element={<PrivacyPage theme={theme} onThemeChange={setTheme} />}
        />
        </Routes>
      </main>
    </PosDataProvider>
  );
}

export default App;
