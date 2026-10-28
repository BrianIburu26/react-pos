import process from "node:process";

const localOrigins = ["http://localhost:5173", "http://localhost:5174"];

function configuredClientOrigins() {
  const configured = (process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
  return [...new Set([...configured, ...(process.env.NODE_ENV === "production" ? [] : localOrigins)])];
}

export function clientRedirectUrl(request, path) {
  const allowedOrigins = configuredClientOrigins();
  const requestOrigin = request.get("origin")?.replace(/\/$/, "");
  const origin = allowedOrigins.includes(requestOrigin)
    ? requestOrigin
    : allowedOrigins.find((candidate) => process.env.NODE_ENV === "production" || !candidate.includes("localhost")) || "http://localhost:5173";

  return new URL(path, origin).toString();
}
