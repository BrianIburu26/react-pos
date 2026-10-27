const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Register with your name and account details.",
  },
  {
    number: "02",
    title: "Submit business information",
    description: "Add your business name and contact details for review.",
  },
  {
    number: "03",
    title: "Sign in after approval",
    description: "Once approved, use your workspace to manage your operations.",
  },
];

function LandingHowItWorks() {
  return (
    <section className="landing-how-it-works" id="how-it-works">
      <div className="landing-container landing-steps-layout">
        <div className="landing-steps-intro">
          <p className="landing-eyebrow">GETTING STARTED</p>
          <h2>Your business gets its own workspace.</h2>
        </div>

        <ol className="landing-steps-list">
          {steps.map(({ number, title, description }) => (
            <li key={number}>
              <span className="landing-step-number">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default LandingHowItWorks;
