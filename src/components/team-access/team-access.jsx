import CashierPermissions from "./cashier-permissions";
import { useCallback, useEffect, useState } from "react";
import { getTeamMembers, inviteTeamMember, removeTeamMember, updateTeamMemberRole } from "../../api/team.js";
import TeamAccessHeader from "./team-access-components/team-access-header";
import TeamAccessStats from "./team-access-components/team-access-stats";
import TeamMemberDialog from "./team-access-components/team-member-dialog";
import TeamMemberRemoveDialog from "./team-access-components/team-member-remove-dialog";
import TeamMembersTable from "./team-access-components/team-members-table";
import TeamRolesGuide from "./team-access-components/team-roles-guide";
import "./team-access.css";

function TeamAccess() {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [pageError, setPageError] = useState("");

  const loadMembers = useCallback(async () => {
    setIsLoading(true);
    setPageError("");
    try {
      const result = await getTeamMembers();
      setMembers(result.members ?? []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadMembers, 0);
    return () => window.clearTimeout(timer);
  }, [loadMembers]);

  function openInviteDialog() {
    setFormError("");
    setIsInviteOpen(true);
  }

  function closeInviteDialog() {
    setFormError("");
    setIsInviteOpen(false);
  }

  async function handleAddMember(details) {
    setFormError("");
    try {
      const result = await inviteTeamMember(details);
      setMembers((currentMembers) => [...currentMembers, result.member]);
      setIsInviteOpen(false);
      setNotice(result.message);
    } catch (error) {
      setFormError(error.message);
    }
  }

  async function handleRoleChange(memberId, role) {
    try {
      const result = await updateTeamMemberRole(memberId, role);
      setMembers((currentMembers) => currentMembers.map((member) => member.id === memberId ? result.member : member));
      setNotice("Team member role updated.");
    } catch (error) {
      setNotice(error.message);
      void loadMembers();
    }
  }

  async function handleConfirmRemove() {
    if (!memberToRemove) return;
    try {
      await removeTeamMember(memberToRemove.id);
      setMembers((currentMembers) => currentMembers.filter((member) => member.id !== memberToRemove.id));
      setNotice(`${memberToRemove.name} no longer has access to this workspace. Their account remains available for other workspaces.`);
      setMemberToRemove(null);
    } catch (error) {
      setNotice(error.message);
    }
  }

  return (
    <section className="dashboard-panel team-access-panel">
      <TeamAccessHeader onAddMember={openInviteDialog} />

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
      <CashierPermissions members={members} />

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
        {isLoading ? <p className="team-access-loading" role="status">Loading workspace members…</p> : pageError ? (
          <div className="team-access-error" role="alert"><p>{pageError}</p><button type="button" onClick={() => void loadMembers()}>Try again</button></div>
        ) : <TeamMembersTable members={members} onRoleChange={handleRoleChange} onRemove={setMemberToRemove} />}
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
