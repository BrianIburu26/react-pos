import SignInDashboardPreview from "./signin-dashboard";

function SignInShowcase() {
  return (
    <aside className="signin-showcase" aria-label="Counter POS overview">
      <div className="signin-showcase-copy">
        <p className="signin-showcase-eyebrow">YOUR BUSINESS, IN FOCUS</p>
        <h2>
          Sell smarter.
          <br />
          Grow with confidence.
        </h2>
        <p>
          Sales, stock, and payments — clear, connected, and ready when you are.
        </p>
      </div>

      <SignInDashboardPreview />
    </aside>
  );
}

export default SignInShowcase;
