import LandingHeader from "./components/landing-page/landing-header.jsx";
import LandingHero from "./components/landing-page/landing-hero.jsx";
import LandingFeatures from "./components/landing-page/landing-features.jsx";
import SignIn from "./components/auth/sign-in.jsx";

function App() {
  return (
    <main>
      <LandingHeader />
      <LandingHero />
      <LandingFeatures />
      <SignIn />
    </main>
  );
}
export default App;
