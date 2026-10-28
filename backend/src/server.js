import "dotenv/config";
import process from "node:process";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import authRouter from "./auth.routes.js";
import adminRouter from "./admin.routes.js";
import businessApplicationsRouter from "./business-applications.routes.js";
import workspaceRouter from "./workspace.routes.js";
import teamRouter from "./team.routes.js";

const requiredEnvironment = ["SUPABASE_URL"];
const hasSupabaseKey =
  process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
const missingEnvironment = requiredEnvironment.filter(
  (name) => !process.env[name],
);

if (!hasSupabaseKey) {
  missingEnvironment.push("SUPABASE_PUBLISHABLE_KEY");
}

if (missingEnvironment.length > 0) {
  console.error(
    `Missing backend environment values: ${missingEnvironment.join(", ")}. ` +
      "Copy backend/.env.example to backend/.env and fill in your Supabase project values.",
  );
  process.exit(1);
}

const app = express();
const port = Number(process.env.PORT) || 3001;
const configuredOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const localDevelopmentOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:5173", "http://localhost:5174"];
const allowedOrigins = [...new Set([...configuredOrigins, ...localDevelopmentOrigins])];

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("This app origin is not allowed."));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use((request, response, next) => {
  response.setHeader("Cache-Control", "private, no-store");

  const origin = request.get("origin");
  const isStateChangingMethod = !["GET", "HEAD", "OPTIONS"].includes(
    request.method,
  );

  if (isStateChangingMethod && origin && !allowedOrigins.includes(origin)) {
    return response.status(403).json({ message: "Request origin is not allowed." });
  }

  return next();
});

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/business-applications", businessApplicationsRouter);
app.use("/api/workspace", workspaceRouter);
app.use("/api/team", teamRouter);

app.use((error, _request, response, _next) => {
  void _next;
  if (error.type === "entity.too.large") {
    return response.status(413).json({ message: "Request body is too large." });
  }

  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ message: "Request body must be valid JSON." });
  }

  console.error("Backend request failed:", error.message);
  return response.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(port, () => {
  console.log(`Counter POS API listening at http://localhost:${port}`);
});
