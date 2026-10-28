import { UserPlus, X } from "lucide-react";
import { useState } from "react";

function TeamMemberDialog({ error, onClose, onAddMember }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Cashier");

  function handleSubmit(event) {
    event.preventDefault();
    onAddMember({ name: name.trim(), email: email.trim(), role });
  }

  return (
    <div className="team-dialog-backdrop" role="presentation" onClick={onClose}>
      <section className="team-member-dialog" role="dialog" aria-modal="true" aria-labelledby="team-member-dialog-title" onClick={(event) => event.stopPropagation()}>
        <header className="team-dialog-header">
          <div className="team-dialog-title-row">
            <span><UserPlus size={20} aria-hidden="true" /></span>
            <div><p>TEAM &amp; ACCESS</p><h2 id="team-member-dialog-title">Add a team member</h2><small>Create a preview of the member and their intended role.</small></div>
          </div>
          <button type="button" className="team-dialog-close" aria-label="Close dialog" onClick={onClose}><X size={19} aria-hidden="true" /></button>
        </header>

        <form className="team-member-form" onSubmit={handleSubmit}>
          <label>Full name<input autoFocus type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Mwangi" required /></label>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@example.com" required /></label>
          <label>Workspace role<select value={role} onChange={(event) => setRole(event.target.value)}><option value="Administrator">Administrator</option><option value="Manager">Manager</option><option value="Cashier">Cashier</option><option value="Viewer">Viewer</option></select></label>
          {error && <p className="team-form-error" role="alert">{error}</p>}
          <p className="team-dialog-preview-note">This creates a local preview only. No invitation email will be sent.</p>
          <footer className="team-dialog-actions">
            <button type="button" className="team-cancel-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="team-submit-button">Add member</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default TeamMemberDialog;
