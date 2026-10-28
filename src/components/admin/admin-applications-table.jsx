import { Check, Eye, X } from "lucide-react";

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function AdminApplicationsTable({ applications, onView, onReview, busyId }) {
  if (applications.length === 0) {
    return (
      <div className="admin-empty-state">
        <span className="admin-empty-icon" aria-hidden="true">✓</span>
        <h3>No applications in this view</h3>
        <p>Try another status filter or search term.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-applications-table">
        <thead>
          <tr>
            <th scope="col">Business</th>
            <th scope="col">Owner account</th>
            <th scope="col">Type</th>
            <th scope="col">Submitted</th>
            <th scope="col">Status</th>
            <th scope="col">Review</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const pending = application.verification_status === "pending";
            const busy = busyId === application.id;

            return (
              <tr key={application.id}>
                <td>
                  <strong>{application.name}</strong>
                  <small>{application.business_offering || "Business workspace"}</small>
                </td>
                <td>{application.account_email || "—"}</td>
                <td>{application.business_type || "—"}</td>
                <td>{formatDate(application.created_at)}</td>
                <td>
                  <span className={`admin-status admin-status-${application.verification_status}`}>
                    {application.verification_status}
                  </span>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button type="button" className="admin-icon-button" onClick={() => onView(application)} aria-label={`View ${application.name}`} title="View details">
                      <Eye size={16} aria-hidden="true" />
                    </button>
                    {pending && (
                      <>
                        <button type="button" className="admin-approve-button" onClick={() => onReview(application, "approved")} disabled={busy}>
                          <Check size={15} aria-hidden="true" /> Approve
                        </button>
                        <button type="button" className="admin-reject-button" onClick={() => onReview(application, "rejected")} disabled={busy}>
                          <X size={15} aria-hidden="true" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AdminApplicationsTable;
