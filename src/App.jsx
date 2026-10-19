import LandingHeader from "./components/landing-page/landing-header.jsx";
import LandingHero from "./components/landing-page/landing-hero.jsx";
import LandingFeatures from "./components/landing-page/landing-features.jsx";
import SignIn from "./components/auth/sign-in.jsx";
import AccountRegistration from "./components/auth/registration.jsx";
import BusinessStup from "./components/business-setup/business-setup.jsx";
import { useState } from "react";

function App() {
  const [showRegistration, setShowRegistration] = useState(false);
  return (
    <main>
      <LandingHeader />
      <LandingHero />
      <LandingFeatures />
      <div id="sign-in">
        {showRegistration ? (
          <AccountRegistration onSignIn={() => setShowRegistration(false)} />
        ) : (
          <SignIn onCreateAccount={() => setShowRegistration(true)} />
        )}
      </div>
      <BusinessStup />
    </main>
  );
}
export default App;
