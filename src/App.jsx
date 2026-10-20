import { Routes, Route, useNavigate } from "react-router-dom";
import LandingPage from "./components/landing-page/landing-page.jsx";
import SignIn from "./components/auth/sign-in.jsx";
import AccountRegistration from "./components/auth/registration.jsx";
import BusinessSetup from "./components/business-setup/business-setup.jsx";
import Dashboard from "./components/dashboard/dashboard.jsx";

function App() {
  const navigate = useNavigate();

  return (
    <main>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/login"
          element={<SignIn onCreateAccount={() => navigate("/register")} />}
        />

        <Route
          path="/register"
          element={
            <AccountRegistration
              onSignIn={() => navigate("/login")}
              onRegistrationComplete={() => navigate("/business")}
            />
          }
        />

        <Route path="/business" element={<BusinessSetup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/inventory" element={<Dashboard />} />
      </Routes>
    </main>
  );
}

export default App;
