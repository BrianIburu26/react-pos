const businessTypes = [
  ["retail", "Retail shop"],
  ["wholesale", "Wholesale"],
  ["food-beverage", "Food and beverage"],
  ["electronics", "Electronics"],
  ["clothing-fashion", "Clothing and fashion"],
  ["beauty-personal-care", "Beauty and personal care"],
  ["health-pharmacy", "Health and pharmacy"],
  ["repair-maintenance", "Repair and maintenance"],
  ["professional-services", "Professional services"],
  ["other", "Other"],
];

const offerings = [
  ["products", "Products"],
  ["services", "Services"],
  ["both", "Products and services"],
];

const currencies = [
  ["KES", "Kenyan shilling (KSh)"],
  ["USD", "US dollar ($)"],
  ["EUR", "Euro (€)"],
];

const timezones = [
  ["Africa/Nairobi", "East Africa Time (Nairobi)"],
  ["Africa/Kampala", "East Africa Time (Kampala)"],
  ["Africa/Dar_es_Salaam", "East Africa Time (Dar es Salaam)"],
];

const ownerRoles = [["owner", "Business owner"]];

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  wide = false,
}) {
  const className = `workspace-field ${wide ? "wide" : ""}`;

  return (
    <label className={className} htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  wide = false,
}) {
  const className = `workspace-field ${wide ? "wide" : ""}`;

  return (
    <label className={className} htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
        required
      >
        <option value="">{placeholder}</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function WorkspacePasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  onToggleVisibility,
}) {
  return (
    <label className="workspace-field" htmlFor={id}>
      <span>{label}</span>
      <div className="signin-password-field">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
        />
        <button
          className="signin-password-toggle"
          type="button"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={onToggleVisibility}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || "Not provided"}</dd>
    </div>
  );
}

function getOptionLabel(options, value) {
  return options.find(([optionValue]) => optionValue === value)?.[1];
}

function BusinessFields({ details, onChange }) {
  return (
    <div className="workspace-form-grid">
      <TextField
        id="businessName"
        label="Business name"
        value={details.businessName}
        onChange={onChange}
        placeholder="e.g. Brayo Electronics"
        required
      />
      <SelectField
        id="businessType"
        label="Business type"
        value={details.businessType}
        onChange={onChange}
        options={businessTypes}
        placeholder="Select business type"
      />
      <TextField
        id="registrationNumber"
        label={<>Registration number <em>(optional)</em></>}
        value={details.registrationNumber}
        onChange={onChange}
        placeholder="Registration number"
      />
      <TextField
        id="taxPin"
        label={<>Tax PIN <em>(optional)</em></>}
        value={details.taxPin}
        onChange={onChange}
        placeholder="Tax PIN"
      />
      <SelectField
        id="offering"
        label="What does your business offer?"
        value={details.offering}
        onChange={onChange}
        options={offerings}
        placeholder="Choose what you sell"
        wide
      />
    </div>
  );
}

function OperationsFields({ details, onChange }) {
  return (
    <div className="workspace-form-grid">
      <TextField
        id="location"
        label="Business location"
        value={details.location}
        onChange={onChange}
        placeholder="Town, street or address"
        required
        wide
      />
      <TextField
        id="phone"
        label="Business phone"
        value={details.phone}
        onChange={onChange}
        placeholder="e.g. +254 712 345 678"
        type="tel"
        required
      />
      <TextField
        id="businessEmail"
        label="Business email"
        value={details.businessEmail}
        onChange={onChange}
        placeholder="business@example.com"
        type="email"
        required
      />
      <SelectField
        id="currency"
        label="Currency"
        value={details.currency}
        onChange={onChange}
        options={currencies}
        placeholder="Choose a currency"
      />
      <SelectField
        id="timezone"
        label="Time zone"
        value={details.timezone}
        onChange={onChange}
        options={timezones}
        placeholder="Choose a time zone"
      />
    </div>
  );
}

function AccountFields({ details, onChange, account, accountCreated }) {
  if (accountCreated) {
    return (
      <div className="workspace-account-created" role="status">
        <span aria-hidden="true">✓</span>
        <div>
          <strong>Sign-in account created</strong>
          <p>{details.ownerName} · {details.ownerEmail}</p>
          <small>Your account is ready. Review your workspace details next.</small>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-form-grid">
      <TextField
        id="ownerName"
        label="Your full name"
        value={details.ownerName}
        onChange={onChange}
        placeholder="e.g. Brian Iburu"
        required
      />
      <TextField
        id="ownerEmail"
        label="Sign-in email"
        value={details.ownerEmail}
        onChange={onChange}
        placeholder="you@example.com"
        type="email"
        required
      />
      <SelectField
        id="ownerRole"
        label="Your role"
        value={details.ownerRole}
        onChange={onChange}
        options={ownerRoles}
        placeholder="Choose your role"
        wide
      />

      <WorkspacePasswordField
        id="workspace-password"
        label="Password"
        value={account.password}
        onChange={account.onPasswordChange}
        visible={account.showPassword}
        onToggleVisibility={account.onTogglePassword}
      />
      <WorkspacePasswordField
        id="workspace-confirm-password"
        label="Confirm password"
        value={account.confirmPassword}
        onChange={account.onConfirmPasswordChange}
        visible={account.showConfirmPassword}
        onToggleVisibility={account.onToggleConfirmPassword}
      />

      <ul className="registration-password-rules wide" aria-label="Password requirements">
        {account.passedRules.map(({ id, label, passed }) => (
          <li className={passed ? "passed" : ""} key={id}>
            <span aria-hidden="true">{passed ? "✓" : "○"}</span>
            {label}
          </li>
        ))}
      </ul>
      <div className={`registration-strength-wrap strength-${account.strengthLabel.toLowerCase().replace(" ", "-")} wide`}>
        <div
          className="registration-strength"
          role="progressbar"
          aria-label="Password strength"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={account.strength}
          aria-valuetext={`${account.strengthLabel}, ${account.strength} of 5 requirements`}
        >
          <span style={{ width: `${account.strength * 20}%` }} />
        </div>
        <p className="registration-strength-label">
          Password strength: {account.strengthLabel} ({account.strength} of 5 rules)
        </p>
      </div>
      <p className="workspace-field-note wide">
        These credentials create your Counter POS sign-in. Keep your password private.
      </p>
    </div>
  );
}

function WorkspaceReview({ details }) {
  return (
    <div className="workspace-review">
      <p className="workspace-review-intro">
        Check your business and account details before submitting the workspace application for review.
      </p>
      <dl className="workspace-review-list">
        <ReviewRow label="Business name" value={details.businessName} />
        <ReviewRow label="Business type" value={getOptionLabel(businessTypes, details.businessType)} />
        <ReviewRow label="Offers" value={getOptionLabel(offerings, details.offering)} />
        <ReviewRow label="Registration number" value={details.registrationNumber} />
        <ReviewRow
          label="Tax PIN"
          value={details.taxPin || (details.taxPinNeedsReentry ? "Re-enter after confirming your email" : "Not provided")}
        />
        <ReviewRow label="Location" value={details.location} />
        <ReviewRow label="Phone" value={details.phone} />
        <ReviewRow label="Business email" value={details.businessEmail} />
        <ReviewRow label="Currency" value={getOptionLabel(currencies, details.currency)} />
        <ReviewRow label="Time zone" value={getOptionLabel(timezones, details.timezone)} />
        <ReviewRow label="Workspace owner" value={details.ownerName} />
        <ReviewRow label="Sign-in email" value={details.ownerEmail} />
      </dl>
    </div>
  );
}

function WorkspaceStepFields({ step, details, onChange, account, accountCreated }) {
  if (step === 0) return <BusinessFields details={details} onChange={onChange} />;
  if (step === 1) return <OperationsFields details={details} onChange={onChange} />;
  if (step === 2) {
    return (
      <AccountFields
        details={details}
        onChange={onChange}
        account={account}
        accountCreated={accountCreated}
      />
    );
  }
  return <WorkspaceReview details={details} />;
}

export default WorkspaceStepFields;
