import { ShieldAlert, X } from "lucide-react";

function TeamMemberRemoveDialog({ member, onCancel, onConfirm }) {
  if (!member) return null;

  return (
    <div className="team-dialog-backdrop" role="presentation" onClick={onCancel}>
      <section className="team-member-dialog team-remove-dialog" role="dialog" aria-modal="true" aria-labelledby="team-remove-title" onClick={(event) => event.stopPropagation()}>
        <header className="team-dialog-header">
          <div className="team-dialog-title-row">
            <span className="team-danger-icon"><ShieldAlert size={20} aria-hidden="true" /></span>
            <div><p>REMOVE MEMBER</p><h2 id="team-remove-title">Remove {member.name}?</h2><small>Their sign-in account will not be deleted.</small></div>
          </div>
          <button type="button" className="team-dialog-close" aria-label="Close dialog" onClick={onCancel}><X size={19} aria-hidden="true" /></button>
        </header>
        <p className="team-remove-copy"><strong>{member.email}</strong> will lose access to this workspace. Their account and access to other workspaces will remain.</p>
        <footer className="team-dialog-actions">
          <button type="button" className="team-cancel-button" onClick={onCancel}>Keep member</button>
          <button type="button" className="team-delete-button" onClick={onConfirm}>Remove member</button>
        </footer>
      </section>
    </div>
  );
}

export default TeamMemberRemoveDialog;
