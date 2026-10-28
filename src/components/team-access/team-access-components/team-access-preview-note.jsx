import { Info } from "lucide-react";

function TeamAccessPreviewNote() {
  return (
    <aside className="team-access-preview-note" role="note">
      <Info size={19} aria-hidden="true" />
      <p>
        <strong>Frontend preview:</strong> changes stay in memory until you refresh.
        Invitations are not emailed, and roles do not restrict access until
        authentication and backend permissions are connected.
      </p>
    </aside>
  );
}

export default TeamAccessPreviewNote;
