async function requestAdminApi(path, { method = "GET", body } = {}) {
  let response;

  try {
    response = await fetch("/api/admin" + path, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("We could not reach the backend. Make sure the Express server is running.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The backend returned a response we could not read.");
  }

  if (!response.ok) {
    const error = new Error(result?.message || "The admin request failed.");
    error.status = response.status;
    throw error;
  }

  return result;
}

export function getAdminAccess() {
  return requestAdminApi("/access");
}

export function getAdminUsers() {
  return requestAdminApi("/users");
}

export function deleteAdminUser(userId, confirmationEmail) {
  return requestAdminApi("/users/" + encodeURIComponent(userId), {
    method: "DELETE",
    body: { confirmationEmail },
  });
}

export function getBusinessApplications() {
  return requestAdminApi("/applications");
}

export function reviewBusinessApplication(applicationId, decision, note = "") {
  return requestAdminApi("/applications/" + encodeURIComponent(applicationId) + "/review", {
    method: "POST",
    body: { decision, note },
  });
}
