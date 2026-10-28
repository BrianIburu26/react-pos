async function requestSecurityApi(path, body) {
  let response;
  try {
    response = await fetch("/api/auth/" + path, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("We could not reach the backend. Please try again.");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(result?.message || "The security update could not be completed.");
    error.status = response.status;
    throw error;
  }
  return result;
}

export function updateAccountEmail(email) {
  return requestSecurityApi("update-email", { email });
}

export function changeAccountPassword(currentPassword, newPassword) {
  return requestSecurityApi("change-password", { currentPassword, newPassword });
}
