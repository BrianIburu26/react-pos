import process from "node:process";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { findUserBusiness } from "./business-context.js";
import { requireAuth } from "./auth.middleware.js";
import { clientRedirectUrl } from "./client-url.js";

const teamRouter = Router();
const allowedRoles = new Set(["admin", "supervisor", "cashier"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

teamRouter.use(requireAuth);

const teamMutationLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many team changes. Please wait and try again." },
});

function serviceKey() {
  return process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
}

async function authAdminRequest(path, { method = "GET", body } = {}) {
  const key = serviceKey();
  const baseUrl = process.env.SUPABASE_URL;
  if (!key || key.startsWith("sb_publishable_")) {
    const error = new Error("Team invitations require SUPABASE_SECRET_KEY in the backend environment.");
    error.status = 503;
    throw error;
  }
  if (!baseUrl) {
    const error = new Error("SUPABASE_URL is missing from the backend environment.");
    error.status = 503;
    throw error;
  }

  const headers = { apikey: key, Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (!key.startsWith("sb_secret_")) headers.Authorization = `Bearer ${key}`;

  const result = await fetch(`${baseUrl.replace(/\/+$/, "")}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = result.status === 204 ? null : await result.json().catch(() => null);
  if (!result.ok) {
    const error = new Error(data?.msg || data?.message || "Supabase could not complete the team request.");
    error.status = result.status;
    throw error;
  }
  return data;
}

async function requireTeamManager(request) {
  const context = await findUserBusiness(request.supabase, request.user.id);
  if (!context || context.business.verification_status !== "approved") {
    const error = new Error("An approved workspace is required to manage team access.");
    error.status = 403;
    throw error;
  }
  if (!new Set(["owner", "admin"]).has(context.role)) {
    const error = new Error("Only the workspace owner or an administrator can manage team access.");
    error.status = 403;
    throw error;
  }
  return context;
}

function mapMember(row, authUsers, ownerId) {
  const authUser = authUsers.find((user) => user.id === row.user_id);
  const isOwner = row.role === "owner" || row.user_id === ownerId;
  return {
    id: row.user_id,
    name: authUser?.user_metadata?.full_name || authUser?.user_metadata?.name || authUser?.email?.split("@")[0] || "Team member",
    email: authUser?.email || "",
    role: isOwner ? "owner" : row.role,
    status: authUser?.email_confirmed_at || authUser?.confirmed_at ? "active" : "invited",
    isOwner,
    createdAt: row.created_at,
  };
}

async function loadAuthUsers() {
  const result = await authAdminRequest("/auth/v1/admin/users?page=1&per_page=1000");
  return result?.users ?? [];
}

teamRouter.get("/members", async (request, response) => {
  try {
    const { business } = await requireTeamManager(request);
    const [{ data: rows, error }, authUsers] = await Promise.all([
      request.supabase
        .from("business_members")
        .select("business_id,user_id,role,created_at")
        .eq("business_id", business.id)
        .order("created_at", { ascending: true }),
      loadAuthUsers(),
    ]);
    if (error) throw error;

    const members = (rows ?? []).map((row) => mapMember(row, authUsers, business.created_by));
    if (!members.some((member) => member.id === business.created_by) && business.created_by) {
      const owner = authUsers.find((user) => user.id === business.created_by);
      members.unshift({
        id: business.created_by,
        name: owner?.user_metadata?.full_name || owner?.user_metadata?.name || owner?.email?.split("@")[0] || "Workspace owner",
        email: owner?.email || "",
        role: "owner",
        status: owner?.email_confirmed_at || owner?.confirmed_at ? "active" : "invited",
        isOwner: true,
        createdAt: business.created_at,
      });
    }

    return response.json({ members });
  } catch (error) {
    console.error("Could not load workspace team:", error.message);
    return response.status(error.status || 500).json({ message: error.status ? error.message : "We could not load the workspace team." });
  }
});

teamRouter.post("/members", teamMutationLimit, async (request, response) => {
  const name = typeof request.body?.name === "string" ? request.body.name.trim().slice(0, 120) : "";
  const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const role = request.body?.role;
  if (name.length < 2 || !emailPattern.test(email) || !allowedRoles.has(role)) {
    return response.status(400).json({ message: "Enter a name, valid email, and choose Administrator, Supervisor, or Cashier." });
  }

  let createdAuthUserId = null;
  try {
    const { business } = await requireTeamManager(request);
    const authUsers = await loadAuthUsers();
    let authUser = authUsers.find((user) => user.email?.toLowerCase() === email);
    let invitationSent = false;

    if (!authUser) {
      const redirectTo = clientRedirectUrl(request, "/invite/accept");
      authUser = await authAdminRequest(`/auth/v1/invite?redirect_to=${encodeURIComponent(redirectTo)}`, {
        method: "POST",
        body: { email, data: { username: name, full_name: name } },
      });
      createdAuthUserId = authUser?.id ?? null;
      invitationSent = true;
    }

    if (!authUser?.id) throw new Error("Supabase did not return the invited account.");

    const { data: existingMembership, error: lookupError } = await request.supabase
      .from("business_members")
      .select("user_id")
      .eq("business_id", business.id)
      .eq("user_id", authUser.id)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existingMembership) {
      if (createdAuthUserId) await authAdminRequest(`/auth/v1/admin/users/${createdAuthUserId}`, { method: "DELETE" }).catch(() => {});
      return response.status(409).json({ message: "That account is already a member of this workspace." });
    }

    const { data: membership, error: insertError } = await request.supabase
      .from("business_members")
      .insert({ business_id: business.id, user_id: authUser.id, role })
      .select("business_id,user_id,role,created_at")
      .single();
    if (insertError) throw insertError;

    return response.status(201).json({
      member: mapMember(membership, [authUser], business.created_by),
      invitationSent,
      message: invitationSent
        ? "Invitation sent. The member can use the email link to set their password."
        : "This existing account was added. They can sign in with their current password.",
    });
  } catch (error) {
    if (createdAuthUserId) {
      await authAdminRequest(`/auth/v1/admin/users/${createdAuthUserId}`, { method: "DELETE" }).catch(() => {});
    }
    console.error("Could not add workspace team member:", error.message);
    return response.status(error.status || 500).json({ message: error.status ? error.message : "We could not add this team member." });
  }
});

teamRouter.patch("/members/:userId", teamMutationLimit, async (request, response) => {
  const { userId } = request.params;
  const role = request.body?.role;
  if (!allowedRoles.has(role)) return response.status(400).json({ message: "Choose Administrator, Supervisor, or Cashier." });

  try {
    const { business } = await requireTeamManager(request);
    if (userId === business.created_by) return response.status(403).json({ message: "The workspace owner's role cannot be changed." });
    const { data, error } = await request.supabase
      .from("business_members")
      .update({ role })
      .eq("business_id", business.id)
      .eq("user_id", userId)
      .select("business_id,user_id,role,created_at")
      .maybeSingle();
    if (error) throw error;
    if (!data) return response.status(404).json({ message: "That team member was not found." });
    const authUsers = await loadAuthUsers();
    return response.json({ member: mapMember(data, authUsers, business.created_by) });
  } catch (error) {
    console.error("Could not update workspace member role:", error.message);
    return response.status(error.status || 500).json({ message: error.status ? error.message : "We could not update this member's role." });
  }
});

teamRouter.delete("/members/:userId", teamMutationLimit, async (request, response) => {
  const { userId } = request.params;
  try {
    const { business } = await requireTeamManager(request);
    if (userId === business.created_by || userId === request.user.id) {
      return response.status(403).json({ message: "The workspace owner cannot remove themselves from team access." });
    }
    const { data, error } = await request.supabase
      .from("business_members")
      .delete()
      .eq("business_id", business.id)
      .eq("user_id", userId)
      .select("user_id")
      .maybeSingle();
    if (error) throw error;
    if (!data) return response.status(404).json({ message: "That team member was not found." });
    return response.status(204).end();
  } catch (error) {
    console.error("Could not remove workspace member:", error.message);
    return response.status(error.status || 500).json({ message: error.status ? error.message : "We could not remove this team member." });
  }
});

teamRouter.route("/members/:id/actions")
  .get(handleCashierActions)
  .put(teamMutationLimit, handleCashierActions);

async function handleCashierActions(request, response) {
  try {
    const { business } = await requireTeamManager(request);
    const actions = request.method === "PUT" ? request.body?.actions : null;
    if (request.method === "PUT" && (!Array.isArray(actions) ||
      actions.some((action) => !["refund", "discount", "stock", "void"].includes(action)))) {
      return response.status(400).json({ message: "Choose valid cashier permissions." });
    }
    const { data, error } = await request.supabase.rpc("manage_cashier_actions", {
      p_business_id: business.id,
      p_user_id: request.params.id,
      p_actions: actions,
    });
    if (error) return response.status(error.code === "42501" ? 403 : 400).json({ message: error.message });
    return response.json({ actions: data });
  } catch (error) {
    return response.status(error.status || 500).json({ message: error.status ? error.message : "Could not load cashier permissions." });
  }
}

export default teamRouter;
