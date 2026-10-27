import { Link } from "react-router-dom";

function SignInFooter() {
  return (
    <footer className="signin-footer">
      <span>© 2026 Counter POS</span>
      <Link className="signin-back-home" to="/">
        <span aria-hidden="true">←</span> Back to landing page
      </Link>
    </footer>
  );
}

export default SignInFooter;
