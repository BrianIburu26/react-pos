import { useState } from "react";
import "../auth/sign-in.css";

function BusinessStup() {
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [businessLocation, setBusinessLocation] = useState("");

  return (
    <section className="sign-in-section">
      <p>BUSINESS SETUP</p>
      <h2>Tell us about your business</h2>

      {/*Business Name Section*/}
      <label htmlFor="business-name">Business name</label>
      <input
        id="business-name"
        type="text"
        value={businessName}
        onChange={(e) => setBusinessName(e.target.value)}
        placeholder="e.g. Brayo Electronics"
        required
      />

      {/*Business Type Section*/}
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

      {/*Business Phone Number Section*/}
      <label htmlFor="business-phone">Business phone number</label>
      <input
        id="business-phone"
        type="tel"
        value={businessPhone}
        onChange={(e) => setBusinessPhone(e.target.value)}
        placeholder="+254 7XX XXX XXX"
      />
      {/*Business Email Section*/}
      <label htmlFor="business-email">Business email account</label>
      <input
        id="business-email"
        type="email"
        value={businessEmail}
        onChange={(e) => setBusinessEmail(e.target.value)}
        placeholder="xyz@gmail.com"
      />
      {/*Business Location Section*/}
      <label htmlFor="business-location">Business location</label>
      <textarea
        id="business-location"
        rows="3"
        value={businessLocation}
        onChange={(e) => setBusinessLocation(e.target.value)}
        placeholder="Enter the town or street address"
      />
    </section>
  );
}
export default BusinessStup;
