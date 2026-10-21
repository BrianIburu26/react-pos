import LandingFeatures from "./landing-features";
import LandingHeader from "./landing-header";
import LandingHero from "./landing-hero";
import "./landing.css";

function LandingPage() {
  return (
    <div className="landing-page">
      <LandingHeader />
      <LandingHero />
      <LandingFeatures />
    </div>
  );
}
export default LandingPage;
