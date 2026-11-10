async function requestTeamApi(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api/team${path}`, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("We could not reach the backend. Check that the Express server is running.");
  }

  const result = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.message || "The team request failed.");
  return result;
}

export function getTeamMembers() {
  return requestTeamApi("/members");
}

export function inviteTeamMember(member) {
  return requestTeamApi("/members", { method: "POST", body: member });
}

export function updateTeamMemberRole(userId, role) {
  return requestTeamApi(`/members/${encodeURIComponent(userId)}`, {
    method: "PATCH",
    body: { role },
  });
}

export function removeTeamMember(userId) {
  return requestTeamApi(`/members/${encodeURIComponent(userId)}`, { method: "DELETE" });
}

export function getCashierActions(userId) {
  return requestTeamApi(`/members/${encodeURIComponent(userId)}/actions`);
}

export function saveCashierActions(userId, actions) {
  return requestTeamApi(`/members/${encodeURIComponent(userId)}/actions`, { method: "PUT", body: { actions } });
}
