import { ReceiptText } from "lucide-react";

const receiptOptions = [
  { value: "58mm", description: "Compact thermal printer" },
  { value: "80mm", description: "Standard thermal printer" },
];

function SettingsReceiptPreferences({
  receiptWidth,
  includeContact,
  onReceiptWidthChange,
  onIncludeContactChange,
}) {
  return (
    <section className="settings-card" aria-labelledby="settings-receipt-title">
      <div className="settings-card-heading">
        <span className="settings-card-icon">
          <ReceiptText size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 id="settings-receipt-title">Receipt preferences</h2>
          <p>Choose the paper width and contact details for printed receipts.</p>
        </div>
      </div>

      <fieldset className="settings-receipt-options">
        <legend>Receipt paper width</legend>
        {receiptOptions.map((option) => (
          <label className="settings-choice" key={option.value}>
            <input
              type="radio"
              name="receipt-width"
              value={option.value}
              checked={receiptWidth === option.value}
              onChange={() => onReceiptWidthChange(option.value)}
            />
            <span>
              <strong>{option.value}</strong>
              <small>{option.description}</small>
            </span>
          </label>
        ))}
      </fieldset>

      <label className="settings-checkbox">
        <input
          type="checkbox"
          checked={includeContact}
          onChange={(event) => onIncludeContactChange(event.target.checked)}
        />
        <span>Show business contact details on receipts</span>
      </label>
    </section>
  );
}

export default SettingsReceiptPreferences;
