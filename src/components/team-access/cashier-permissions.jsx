import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { getCashierActions, saveCashierActions } from "../../api/team.js";

const actionLabels = {
  refund: "Record refunds",
  discount: "Apply checkout discounts",
  stock: "Adjust product stock",
  void: "Void completed sales",
};

function CashierActions({ member }) {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let current = true;
    getCashierActions(member.id).then((result) => {
      if (current) {
        setActions(result.actions);
        setReady(true);
      }
    }).catch((error) => {
      if (current) setMessage(error.message);
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [member.id]);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const result = await saveCashierActions(member.id, actions);
      setActions(result.actions);
      setMessage("Cashier permissions saved.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="cashier-actions-form" onSubmit={submit}>
      <fieldset disabled={loading || !ready}>
        <legend>Allowed actions for {member.name}</legend>
        {Object.entries(actionLabels).map(([action, label]) => (
          <label key={action}>
            <input type="checkbox" checked={actions.includes(action)} onChange={(event) => {
              setActions((current) => event.target.checked ? [...current, action] : current.filter((value) => value !== action));
            }} />
            {label}
          </label>
        ))}
      </fieldset>
      <button className="sales-history-view-button" type="submit" disabled={loading || !ready}>
        {loading ? "Please wait…" : "Save permissions"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

function CashierPermissions({ members }) {
  const [selectedId, setSelectedId] = useState("");
  const cashiers = members.filter((member) => member.role === "cashier");
  const member = cashiers.find((cashier) => cashier.id === selectedId);
  if (!cashiers.length) return null;

  return (
    <section className="cashier-actions">
      <header className="cashier-actions-heading">
        <span><ShieldCheck size={21} aria-hidden="true" /></span>
        <div><h3>Cashier permissions</h3><p>Choose which actions a cashier may perform without a manager.</p></div>
      </header>
      <label>Cashier
        <select value={member?.id ?? ""} onChange={(event) => setSelectedId(event.target.value)}>
          <option value="">Select cashier</option>
          {cashiers.map((cashier) => <option key={cashier.id} value={cashier.id}>{cashier.name}</option>)}
        </select>
      </label>
      {member && <CashierActions key={member.id} member={member} />}
    </section>
  );
}

export default CashierPermissions;

