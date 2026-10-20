import { useState } from "react";
import "../auth/sign-in.css";

function BusinessSetup() {
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [businessLocation, setBusinessLocation] = useState("");
  const [setupMessage, setSetupMessage] = useState("");

  function handleBusinessSubmit(event) {
    event.preventDefault();
    setSetupMessage("Your business details are ready to review.");
  }

  return (
    <section className="sign-in-section business-setup-section">
      <div className="sign-in-brand">
        <span className="sign-in-logo" aria-hidden="true">
          CP
        </span>
        <span>Counter POS</span>
      </div>

      <div className="sign-in-intro">
        <p className="sign-in-eyebrow">Business setup · Step 1</p>
        <h2>Tell us about your business</h2>
        <p>Enter your business details, then review them before continuing.</p>
      </div>

      <form className="business-setup-form" onSubmit={handleBusinessSubmit}>
        <div className="business-field">
          <label htmlFor="business-name">Business name</label>
          <input
            id="business-name"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Brayo Electronics"
            required
          />
        </div>

        <div className="business-field">
          <label htmlFor="business-type">Business type</label>
          <select
            id="business-type"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            required
          >
            <option value="">Select business type</option>
            <option value="retail">Retail</option>
            <option value="service">Service business</option>
            <option value="both">Products and services</option>
          </select>
        </div>

        <div className="business-field">
          <label htmlFor="business-phone">Business phone number</label>
          <input
            id="business-phone"
            type="tel"
            value={businessPhone}
            onChange={(e) => setBusinessPhone(e.target.value)}
            placeholder="+254 7XX XXX XXX"
          />
        </div>

        <div className="business-field">
          <label htmlFor="business-email">Business email</label>
          <input
            id="business-email"
            type="email"
            value={businessEmail}
            onChange={(e) => setBusinessEmail(e.target.value)}
            placeholder="name@business.com"
          />
        </div>

        <div className="business-field business-field-full">
          <label htmlFor="business-location">Business location</label>
          <textarea
            id="business-location"
            rows="3"
            value={businessLocation}
            onChange={(e) => setBusinessLocation(e.target.value)}
            placeholder="Enter the town or street address"
          />
        </div>

        <button className="sign-in-submit business-submit" type="submit">
          Review details
        </button>
      </form>

      {setupMessage && (
        <div className="business-review" role="status">
          <div className="business-review-heading">
            <span className="business-review-check" aria-hidden="true">
              ✓
            </span>
            <div>
              <p className="sign-in-eyebrow">Details entered</p>
              <h3>Review your business details</h3>
            </div>
          </div>

          <div className="business-review-grid">
            <div className="business-review-item">
              <span>Business name</span>
              <strong>{businessName}</strong>
            </div>

            <div className="business-review-item">
              <span>Business type</span>
              <strong>
                {businessType === "retail"
                  ? "Retail"
                  : businessType === "service"
                    ? "Service business"
                    : "Products and services"}
              </strong>
            </div>

            <div className="business-review-item">
              <span>Phone</span>
              <strong>{businessPhone || "Not provided"}</strong>
            </div>

            <div className="business-review-item">
              <span>Email</span>
              <strong>{businessEmail || "Not provided"}</strong>
            </div>

            <div className="business-review-item business-review-full">
              <span>Location</span>
              <strong>{businessLocation || "Not provided"}</strong>
            </div>
          </div>

          <button
            className="business-edit-button"
            type="button"
            onClick={() => setSetupMessage("")}
          >
            Edit details
          </button>
        </div>
      )}
    </section>
  );
}
export default BusinessSetup;
