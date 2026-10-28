import { useState } from "react";
import TeamAccessHeader from "./team-access-components/team-access-header";
import TeamAccessPreviewNote from "./team-access-components/team-access-preview-note";
import TeamAccessStats from "./team-access-components/team-access-stats";
import TeamMemberDialog from "./team-access-components/team-member-dialog";
import TeamMemberRemoveDialog from "./team-access-components/team-member-remove-dialog";
import TeamMembersTable from "./team-access-components/team-members-table";
import TeamRolesGuide from "./team-access-components/team-roles-guide";
import "./team-access.css";

const ownerMember = {
  id: "workspace-owner",
  name: "Brian Iburu",
  email: "brianiburu2024@gmail.com",
  role: "Owner",
  status: "Active",
  isOwner: true,
};

function TeamAccess() {
  const [members, setMembers] = useState([ownerMember]);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  function openInviteDialog() {
    setFormError("");
    setIsInviteOpen(true);
  }

  function closeInviteDialog() {
    setFormError("");
    setIsInviteOpen(false);
  }

  function handleAddMember(details) {
    const emailAlreadyAdded = members.some(
      (member) => member.email.toLowerCase() === details.email.toLowerCase(),
    );

    if (emailAlreadyAdded) {
      setFormError("A team member with this email is already listed.");
      return;
    }

    setMembers((currentMembers) => [
      ...currentMembers,
      { id: crypto.randomUUID(), ...details, status: "Draft", isOwner: false },
    ]);
    setIsInviteOpen(false);
    setNotice("Member added to the preview. No invitation email was sent.");
  }

  function handleRoleChange(memberId, role) {
    setMembers((currentMembers) =>
      currentMembers.map((member) =>
        member.id === memberId ? { ...member, role } : member,
      ),
    );
    setNotice("Role changed in this preview only.");
  }

  function handleConfirmRemove() {
    if (!memberToRemove) return;
    setMembers((currentMembers) =>
      currentMembers.filter((member) => member.id !== memberToRemove.id),
    );
    setNotice(memberToRemove.name + " was removed from this preview.");
    setMemberToRemove(null);
  }

  return (
    <section className="dashboard-panel team-access-panel">
      <TeamAccessHeader onAddMember={openInviteDialog} />
      <TeamAccessPreviewNote />

      {notice && (
        <p className="team-access-notice" role="status">
          {notice}
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </p>
      )}

      <TeamAccessStats members={members} />

      <section
        className="team-members-section"
        aria-labelledby="team-members-title"
      >
        <div className="team-section-heading">
          <div>
            <p className="team-access-eyebrow">WORKSPACE PEOPLE</p>
            <h3 id="team-members-title">Members</h3>
          </div>
          <span>
            {members.length} {members.length === 1 ? "person" : "people"}
          </span>
        </div>
        <TeamMembersTable
          members={members}
          onRoleChange={handleRoleChange}
          onRemove={setMemberToRemove}
        />
      </section>

      <TeamRolesGuide />

      {isInviteOpen && (
        <TeamMemberDialog
          error={formError}
          onClose={closeInviteDialog}
          onAddMember={handleAddMember}
        />
      )}
      {memberToRemove && (
        <TeamMemberRemoveDialog
          member={memberToRemove}
          onCancel={() => setMemberToRemove(null)}
          onConfirm={handleConfirmRemove}
        />
      )}
    </section>
  );
}

export default TeamAccess;
