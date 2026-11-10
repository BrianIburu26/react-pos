import { Building2, Check, Mail, MapPin, Phone, X } from "lucide-react";

function AdminApplicationDialog({ application, onClose, onReview }) {
  if (!application) return null;
  const pending = application.verification_status === "pending";

  return (
    <div
      className="admin-dialog-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-application-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="admin-dialog-header">
          <div className="admin-dialog-heading-icon">
            <Building2 size={20} aria-hidden="true" />
          </div>
          <div>
            <p>BUSINESS APPLICATION</p>
            <h2 id="admin-application-title">{application.name}</h2>
          </div>
          <button
            className="admin-dialog-close"
            type="button"
            aria-label="Close details"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </header>

        <div className="admin-detail-grid">
          <div>
            <span>Business type</span>
            <strong>{application.business_type || "—"}</strong>
          </div>
          <div>
            <span>Offers</span>
            <strong>{application.business_offering || "—"}</strong>
          </div>
          <div>
            <span>Owner account</span>
            <strong>
              <Mail size={15} />
              {application.account_email || "—"}
            </strong>
          </div>
          <div>
            <span>Business email</span>
            <strong>
              <Mail size={15} />
              {application.contact_email || "—"}
            </strong>
          </div>
          <div>
            <span>Phone</span>
            <strong>
              <Phone size={15} />
              {application.phone || "—"}
            </strong>
          </div>
          <div>
            <span>Location</span>
            <strong>
              <MapPin size={15} />
              {application.address || "—"}
            </strong>
          </div>
          <div>
            <span>Registration number</span>
            <strong>{application.registration_number || "Not provided"}</strong>
          </div>
          <div>
            <span>Tax PIN</span>
            <strong>{application.tax_pin || "Not provided"}</strong>
          </div>
          {application.verification_note && (
            <div className="admin-detail-wide">
              <span>Review note</span>
              <strong>{application.verification_note}</strong>
            </div>
          )}
        </div>

        <footer className="admin-dialog-actions">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={onClose}
          >
            Close
          </button>
          {pending && (
            <>
              <button
                type="button"
                className="admin-reject-button"
                onClick={() => onReview(application, "rejected")}
              >
                <X size={15} /> Reject
              </button>
              <button
                type="button"
                className="admin-approve-button"
                onClick={() => onReview(application, "approved")}
              >
                <Check size={15} /> Approve workspace
              </button>
            </>
          )}
        </footer>
      </section>
    </div>
  );
}

export default AdminApplicationDialog;
