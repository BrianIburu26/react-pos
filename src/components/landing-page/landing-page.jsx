import LandingHeader from "./landing-header";
import LandingHero from "./landing-hero";
import LandingFeatures from "./landing-features";
import LandingHowItWorks from "./landing-how-it-works";
import LandingPrivacy from "./landing-privacy";
import LandingFooter from "./landing-footer";
import "./landing.css";

function LandingPage({ theme, onThemeChange }) {
  return (
    <div className="landing-page">
      <LandingHeader theme={theme} onThemeChange={onThemeChange} />

      <LandingHero />

      <LandingFeatures />

      <LandingHowItWorks />

      <LandingPrivacy />

      <LandingFooter />
    </div>
  );
}

export default LandingPage;
