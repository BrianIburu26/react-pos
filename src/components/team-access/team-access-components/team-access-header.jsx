import { UserPlus } from "lucide-react";

function TeamAccessHeader({ onAddMember }) {
  return (
    <header className="team-access-header">
      <div>
        <p className="team-access-eyebrow">WORKSPACE ADMINISTRATION</p>
        <h2>Team &amp; access</h2>
        <p>Manage who can use this workspace and the role they have.</p>
      </div>
      <button className="team-add-button" type="button" onClick={onAddMember}>
        <UserPlus size={17} aria-hidden="true" />
        Add team member
      </button>
    </header>
  );
}

export default TeamAccessHeader;
