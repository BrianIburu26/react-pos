import { Check, X } from "lucide-react";
import { useState } from "react";

function AdminReviewDialog({ target, onCancel, onConfirm, isSaving }) {
  const [note, setNote] = useState("");
  if (!target) return null;

  const isRejecting = target.decision === "rejected";

  function handleSubmit(event) {
    event.preventDefault();
    onConfirm(note.trim());
  }

  return (
    <div className="admin-dialog-backdrop" role="presentation" onClick={onCancel}>
      <section className="admin-dialog admin-review-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-review-title" onClick={(event) => event.stopPropagation()}>
        <header className="admin-dialog-header">
          <div className={`admin-dialog-heading-icon ${isRejecting ? "is-danger" : "is-success"}`}>
            {isRejecting ? <X size={20} aria-hidden="true" /> : <Check size={20} aria-hidden="true" />}
          </div>
          <div>
            <p>{isRejecting ? "DECLINE APPLICATION" : "APPROVE APPLICATION"}</p>
            <h2 id="admin-review-title">{isRejecting ? "Reject this workspace?" : "Approve this workspace?"}</h2>
          </div>
          <button className="admin-dialog-close" type="button" aria-label="Close review" onClick={onCancel}><X size={19} /></button>
        </header>

        <form onSubmit={handleSubmit}>
          <p className="admin-review-copy">
            {isRejecting
              ? `Add a reason for declining ${target.application.name}. The owner can see this note.`
              : `${target.application.name} will be able to sign in and use its business workspace.`}
          </p>

          {isRejecting && (
            <label className="admin-review-note">
              Reason for rejection
              <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} required rows={4} placeholder="Explain what needs to be corrected…" />
            </label>
          )}

          <footer className="admin-dialog-actions">
            <button type="button" className="admin-secondary-button" onClick={onCancel} disabled={isSaving}>Cancel</button>
            <button type="submit" className={isRejecting ? "admin-reject-button" : "admin-approve-button"} disabled={isSaving || (isRejecting && !note.trim())}>
              {isRejecting ? <X size={15} /> : <Check size={15} />}
              {isSaving ? "Saving…" : isRejecting ? "Reject application" : "Approve workspace"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default AdminReviewDialog;
