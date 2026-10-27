import { Package, ReceiptText, UsersRound } from "lucide-react";

const features = [
  {
    id: "checkout",
    title: "Checkout and receipts",
    description:
      "Record sales, choose a payment method and provide customers with a receipt.",
    Icon: ReceiptText,
  },
  {
    id: "products",
    title: "Products and services",
    description:
      "Organize your catalogue with categories, prices and stock information.",
    Icon: Package,
  },
  {
    id: "customers",
    title: "Customers and reporting",
    description:
      "Keep customer account activity together with expenses and business reports.",
    Icon: UsersRound,
  },
];

function LandingFeatures() {
  return (
    <section className="landing-features" id="features">
      <div className="landing-container">
        <div className="landing-centered-heading">
          <p className="landing-eyebrow">BUILT FOR DAY-TO-DAY WORK</p>
          <h2>Keep the moving parts connected.</h2>
          <p>
            Tools for recording transactions and keeping track of what your
            business needs.
          </p>
        </div>

        <div className="landing-feature-grid">
          {features.map(({ id, title, description, Icon }) => (
            <article className="landing-feature-card" key={id}>
              <span className="landing-feature-icon">
                <Icon size={21} aria-hidden="true" />
              </span>

              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingFeatures;
