import "./landing-header.css";

function LandingHeader() {
  return (
    <header className="landing-header">
      <a className="landing-brand" href="/">
        Counter POS
      </a>

      <a className="landing-sign-in" href="#login">
        Sign in
      </a>
    </header>
  );
}

export default LandingHeader;
