import { useState } from "react";

function CustomerForm({ customer, onAddCustomer, onUpdateCustomer, onCancel }) {
  const isEditing = Boolean(customer);

  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");

  function handleSubmit(event) {
    event.preventDefault();

    const customerDetails = {
      id: isEditing ? customer.id : Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
    };

    if (isEditing) {
      onUpdateCustomer(customerDetails);
    } else {
      onAddCustomer(customerDetails);
    }
  }

  return (
    <form className="customer-form" onSubmit={handleSubmit}>
      <label htmlFor="customer-name">Customer name</label>
      <input
        id="customer-name"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />

      <label htmlFor="customer-phone">Phone number</label>
      <input
        id="customer-phone"
        type="tel"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        required
      />

      <label htmlFor="customer-email">Email address</label>
      <input
        id="customer-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <div className="customer-form-actions">
        <button
          className="customer-form-cancel"
          type="button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button className="customer-form-submit" type="submit">
          {isEditing ? "Save changes" : "Add customer"}
        </button>
      </div>
    </form>
  );
}

export default CustomerForm;
