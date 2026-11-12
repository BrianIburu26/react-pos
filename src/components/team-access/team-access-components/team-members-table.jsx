import { ShieldCheck, Trash2 } from "lucide-react";

const editableRoles = [{ value: "admin", label: "Administrator" }, { value: "supervisor", label: "Supervisor" }, { value: "cashier", label: "Cashier" }];

function TeamMembersTable({ members, onRoleChange, onRemove }) {
  return (
    <div className="team-members-table-wrap">
      <table className="team-members-table">
        <thead><tr><th scope="col">Team member</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Access</th></tr></thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id}>
              <td>
                <div className="team-member-identity">
                  <span className="team-member-avatar">{member.name.trim().charAt(0).toUpperCase()}</span>
                  <span><strong>{member.name}</strong><small>{member.email}</small></span>
                </div>
              </td>
              <td>
                {member.isOwner ? (
                  <span className="team-owner-role"><ShieldCheck size={15} aria-hidden="true" />Owner</span>
                ) : (
                  <select className="team-role-select" aria-label={"Role for " + member.name} value={member.role} onChange={(event) => onRoleChange(member.id, event.target.value)}>
                    {editableRoles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                  </select>
                )}
              </td>
              <td><span className={"team-member-status " + (member.status === "active" ? "is-active" : "is-draft")}><span aria-hidden="true" />{member.status === "active" ? "Active" : "Invitation pending"}</span></td>
              <td>
                {member.isOwner ? <span className="team-owner-note">Workspace owner</span> : (
                  <button className="team-remove-button" type="button" onClick={() => onRemove(member)} aria-label={"Remove " + member.name}>
                    <Trash2 size={15} aria-hidden="true" />Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TeamMembersTable;
