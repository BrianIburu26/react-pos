import { CalendarDays, ShieldCheck, Trash2 } from "lucide-react";

function formatDate(value) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function AdminUsersTable({
  users,
  onDelete,
  currentPage,
  totalPages,
  onPageChange,
}) {
  if (users.length === 0) {
    return (
      <div className="admin-empty-state">
        <span className="admin-empty-icon"><ShieldCheck size={20} aria-hidden="true" /></span>
        <h3>No accounts match this search</h3>
        <p>Try a different name or email address.</p>
      </div>
    );
  }

  return (
    <>
      <div className="admin-table-wrap">
        <table className="admin-users-table">
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Joined</th>
              <th scope="col">Last sign-in</th>
              <th scope="col">Email status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.fullName || "Unnamed user"}</strong>
                  <small>{user.email || "No email address"}</small>
                  {user.isCurrentUser && <span className="admin-user-you">Your account</span>}
                </td>
                <td><CalendarDays size={14} aria-hidden="true" /> {formatDate(user.createdAt)}</td>
                <td>{formatDate(user.lastSignInAt)}</td>
                <td>
                  <span className={"admin-user-status " + (user.emailConfirmed ? "confirmed" : "unconfirmed")}>
                    {user.emailConfirmed ? "Confirmed" : "Unconfirmed"}
                  </span>
                </td>
                <td>
                  <button
                    className="admin-user-delete"
                    type="button"
                    onClick={() => onDelete(user)}
                    disabled={user.isCurrentUser}
                    title={user.isCurrentUser ? "You cannot delete your own administrator account" : "Permanently delete this account and its business data"}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="admin-user-pagination">
        <span>Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></span>
        <div>
          <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1}>Previous</button>
          <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages}>Next</button>
        </div>
      </footer>
    </>
  );
}

export default AdminUsersTable;
