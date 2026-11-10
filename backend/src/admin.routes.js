import process from "node:process";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "./auth.middleware.js";

const adminRouter = Router();
const applicationIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

adminRouter.use(requireAuth);

const userManagementLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many user-management requests. Please wait and try again.",
  },
});

function adminKey() {
  return (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function adminKeyRequired() {
  const error = new Error(
    "Add a Supabase secret key (sb_secret_…) as SUPABASE_SECRET_KEY in the backend environment. A publishable key cannot list or delete Auth users.",
  );
  error.status = 503;
  return error;
}

function supabaseUrlRequired() {
  const error = new Error(
    "User management requires SUPABASE_URL in the backend environment.",
  );
  error.status = 503;
  return error;
}

async function requestSupabaseAdmin(path, { method = "GET" } = {}) {
  const key = adminKey();
  const baseUrl = process.env.SUPABASE_URL;
  if (!key || key.startsWith("sb_publishable_")) throw adminKeyRequired();
  if (!baseUrl) throw supabaseUrlRequired();

  const headers = {
    apikey: key,
    Accept: "application/json",
  };

  // New sb_secret keys are API keys, not JWTs. Legacy service_role keys still
  // need the bearer header for the Auth Admin REST API.
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = "Bearer " + key;
  }

  const response = await fetch(baseUrl.replace(/\/+$/, "") + path, {
    method,
    headers,
  });
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      body?.msg || body?.message || "Supabase user management request failed.",
    );
    error.status = response.status;
    throw error;
  }

  return body;
}

async function checkPlatformAdmin(request) {
  const { data, error } = await request.supabase.rpc("is_platform_admin");
  if (error) throw error;
  return data === true;
}

function isPermissionError(error) {
  return (
    error?.code === "42501" ||
    /platform administrator access required/i.test(error?.message ?? "")
  );
}

function safeAdminUser(user, currentUserId) {
  return {
    id: user.id,
    email: user.email || "",
    fullName: user.user_metadata?.full_name || user.user_metadata?.name || "",
    createdAt: user.created_at || null,
    lastSignInAt: user.last_sign_in_at || null,
    emailConfirmed: Boolean(user.email_confirmed_at || user.confirmed_at),
    isCurrentUser: user.id === currentUserId,
  };
}

adminRouter.get("/access", async (request, response) => {
  try {
    return response.json({
      isPlatformAdmin: await checkPlatformAdmin(request),
    });
  } catch (error) {
    console.error(
      "Could not verify platform administrator access:",
      error.message,
    );
    return response
      .status(500)
      .json({ message: "We could not verify admin access." });
  }
});

adminRouter.get("/users", userManagementLimiter, async (request, response) => {
  try {
    if (!(await checkPlatformAdmin(request))) {
      return response
        .status(403)
        .json({ message: "Platform administrator access required." });
    }

    const result = await requestSupabaseAdmin(
      "/auth/v1/admin/users?page=1&per_page=1000",
    );
    const users = (result?.users ?? []).map((user) =>
      safeAdminUser(user, request.user.id),
    );
    return response.json({ users, hasMore: users.length >= 1000 });
  } catch (error) {
    if (isPermissionError(error)) {
      return response
        .status(403)
        .json({ message: "Platform administrator access required." });
    }
    if (error.status === 503) {
      return response.status(503).json({ message: error.message });
    }
    console.error("Could not load platform users:", error.message);
    return response
      .status(502)
      .json({ message: "We could not load users from Supabase Auth." });
  }
});

adminRouter.delete(
  "/users/:userId",
  userManagementLimiter,
  async (request, response) => {
    let businessDataRemoved = false;
    let deletionStage = "auth-user-lookup";
    const { userId } = request.params;
    const confirmationEmail =
      typeof request.body?.confirmationEmail === "string"
        ? request.body.confirmationEmail.trim().toLowerCase()
        : "";

    if (!applicationIdPattern.test(userId)) {
      return response
        .status(400)
        .json({ message: "Choose a valid user account." });
    }

    try {
      if (!(await checkPlatformAdmin(request))) {
        return response
          .status(403)
          .json({ message: "Platform administrator access required." });
      }
      if (!adminKey()) throw adminKeyRequired();

      const targetResponse = await requestSupabaseAdmin(
        "/auth/v1/admin/users/" + encodeURIComponent(userId),
      );
      // The Auth Admin endpoint can return either a raw user or { user }.
      // Supabase's JS client normalizes both response shapes.
      const targetUser = targetResponse?.user ?? targetResponse;
      if (!targetUser?.id) {
        return response
          .status(404)
          .json({ message: "This user account could not be found." });
      }
      if (targetUser.id === request.user.id) {
        return response
          .status(403)
          .json({
            message: "You cannot delete your own administrator account.",
          });
      }
      if (
        !targetUser.email ||
        confirmationEmail !== targetUser.email.toLowerCase()
      ) {
        return response
          .status(400)
          .json({
            message: "The confirmation email does not match this account.",
          });
      }

      deletionStage = "workspace-data-cleanup";
      const { error: cleanupError } = await request.supabase.rpc(
        "delete_platform_user_data",
        {
          p_user_id: targetUser.id,
        },
      );
      if (cleanupError) throw cleanupError;
      businessDataRemoved = true;

      deletionStage = "auth-user-delete";
      await requestSupabaseAdmin(
        "/auth/v1/admin/users/" + encodeURIComponent(targetUser.id),
        { method: "DELETE" },
      );

      return response.json({
        success: true,
        message:
          "The user account and its business data were permanently deleted.",
      });
    } catch (error) {
      if (isPermissionError(error)) {
        return response
          .status(403)
          .json({
            message: error.message || "Platform administrator access required.",
          });
      }
      if (error.status === 503) {
        return response.status(503).json({ message: error.message });
      }
      if (error.status === 404 && deletionStage === "auth-user-lookup") {
        return response
          .status(404)
          .json({ message: "This user account could not be found." });
      }
      if (
        /cannot delete your own|platform-admin accounts cannot be deleted/i.test(
          error?.message ?? "",
        )
      ) {
        return response
          .status(403)
          .json({
            message: "Administrator accounts are protected from deletion.",
          });
      }
      if (businessDataRemoved) {
        console.error(
          "Could not finish deleting the Supabase Auth account during " +
            deletionStage +
            ":",
          error.message,
        );
        return response.status(502).json({
          message:
            "Workspace data was removed, but Supabase could not finish deleting the Auth account. Contact support before retrying.",
        });
      }
      console.error(
        "Could not permanently delete the user during " + deletionStage + ":",
        error.message,
      );
      return response
        .status(500)
        .json({
          message: "We could not permanently delete this user and their data.",
        });
    }
  },
);

adminRouter.get("/applications", async (request, response) => {
  try {
    if (!(await checkPlatformAdmin(request))) {
      return response
        .status(403)
        .json({ message: "Platform administrator access required." });
    }

    const { data, error } = await request.supabase.rpc(
      "get_business_review_queue",
    );
    if (error) throw error;
    return response.json({ applications: data ?? [] });
  } catch (error) {
    if (isPermissionError(error)) {
      return response
        .status(403)
        .json({ message: "Platform administrator access required." });
    }
    console.error(
      "Could not load business applications for review:",
      error.message,
    );
    return response
      .status(500)
      .json({ message: "We could not load business applications." });
  }
});

adminRouter.post(
  "/applications/:applicationId/review",
  async (request, response) => {
    const { applicationId } = request.params;
    const decision = request.body?.decision;
    const note =
      typeof request.body?.note === "string"
        ? request.body.note.trim().slice(0, 1000)
        : "";

    if (!applicationIdPattern.test(applicationId)) {
      return response
        .status(400)
        .json({ message: "Choose a valid business application." });
    }
    if (!["approved", "rejected"].includes(decision)) {
      return response
        .status(400)
        .json({ message: "Choose approve or reject." });
    }
    if (decision === "rejected" && !note) {
      return response
        .status(400)
        .json({ message: "Add a reason before rejecting this application." });
    }

    try {
      if (!(await checkPlatformAdmin(request))) {
        return response
          .status(403)
          .json({ message: "Platform administrator access required." });
      }

      const { error } = await request.supabase.rpc("review_business", {
        p_business_id: applicationId,
        p_decision: decision,
        p_note: note,
      });
      if (error) throw error;

      return response.json({ success: true, decision });
    } catch (error) {
      if (isPermissionError(error)) {
        return response
          .status(403)
          .json({ message: "Platform administrator access required." });
      }
      if (/business application not found/i.test(error?.message ?? "")) {
        return response
          .status(404)
          .json({ message: "This business application could not be found." });
      }
      console.error(
        "Could not review the business application:",
        error.message,
      );
      return response
        .status(500)
        .json({ message: "We could not save this application decision." });
    }
  },
);

export default adminRouter;
