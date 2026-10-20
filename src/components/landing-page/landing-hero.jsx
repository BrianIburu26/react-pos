import "./landing-hero.css";
import { Link } from "react-router-dom";

function LandingHero() {
  return (
    <section className="landing-hero">
      <p className="landing-eyebrow">A clearer view of your business</p>

      <h1>Sales, stock and customers in one place.</h1>

      <p>
        Manage your products, services, sales and customers from one simple
        workspace.
      </p>

      <Link className="landing-primary-button" to="/register">
        Create a business workspace
      </Link>
    </section>
  );
}
export default LandingHero;
