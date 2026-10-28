export async function submitBusinessApplication(details) {
  let response;

  try {
    response = await fetch("/api/business-applications", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(details),
    });
  } catch {
    throw new Error(
      "We could not reach the backend. Make sure the Express server is running.",
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The backend returned a response we could not read.");
  }

  if (!response.ok) {
    throw new Error(result?.message || "We could not submit your workspace application.");
  }

  return result.application;
}
