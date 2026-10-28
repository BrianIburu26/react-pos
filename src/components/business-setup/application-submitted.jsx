import { Building2, CircleCheck, Clock3 } from "lucide-react";

function BusinessApplicationSubmitted({ application }) {
  return (
    <section
      className="workspace-application-success"
      aria-labelledby="workspace-application-success-title"
      role="status"
    >
      <span className="workspace-application-success-icon" aria-hidden="true">
        <CircleCheck size={25} />
      </span>
      <p className="signin-eyebrow">APPLICATION RECEIVED</p>
      <h2 id="workspace-application-success-title">Your workspace is in review</h2>
      <p className="workspace-application-success-copy">
        <strong>{application.businessName}</strong> has been submitted. We’ll activate
        the workspace after an administrator reviews the details.
      </p>

      <dl className="workspace-application-details">
        <div>
          <dt>Status</dt>
          <dd><Clock3 size={15} aria-hidden="true" /> Pending review</dd>
        </div>
        <div>
          <dt>Application reference</dt>
          <dd><Building2 size={15} aria-hidden="true" /> {application.id}</dd>
        </div>
      </dl>
    </section>
  );
}

export default BusinessApplicationSubmitted;
