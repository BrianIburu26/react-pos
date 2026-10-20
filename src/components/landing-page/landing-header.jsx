import "./landing-header.css";
import { Link } from "react-router-dom";

function LandingHeader() {
  return (
    <header className="landing-header">
      <a className="landing-brand" href="/">
        Counter POS
      </a>

      <Link className="landing-sign-in" to="/login">
        Sign in
      </Link>
    </header>
  );
}

export default LandingHeader;
