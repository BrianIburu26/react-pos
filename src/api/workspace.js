async function requestWorkspaceApi(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api/workspace${path}`, {
      method,
      signal,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("We could not reach the backend. Make sure the Express server is running.");
  }

  let result;
  try {
    result = response.status === 204 ? { ok: true } : await response.json();
  } catch {
    throw new Error("The backend returned a response we could not read.");
  }

  if (!response.ok) throw new Error(result?.message || "The workspace request failed.");
  return result;
}

export default requestWorkspaceApi;
