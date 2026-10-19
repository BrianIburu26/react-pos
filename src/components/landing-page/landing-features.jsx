import "./landing-features.css";

const features = [
  {
    id: 1,
    title: "Sales and checkout",
    description: "Record sales and prepare clear receipts for customers.",
  },
  {
    id: 2,
    title: "Products and stock",
    description: "Organize products, categories, prices and stock levels.",
  },
  {
    id: 3,
    title: "Reports",
    description: "Review sales and understand how your business is doing.",
  },
];

function LandingFeatures() {
  return (
    <section className="landing-features">
      <p>MADE FOR DAILY BUSINESS</p>
      <h2>Everything in one workspace</h2>

      <div className="feature-grid">
        {features.map((feature) => (
          <article className="feature-card" key={feature.id}>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export default LandingFeatures;
