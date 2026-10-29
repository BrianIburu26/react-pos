import process from "node:process";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "./auth.middleware.js";
import { createRequestSupabaseClient, toSafeUser } from "./supabase-server.js";
import { clientRedirectUrl } from "./client-url.js";

const authRouter = Router();

const signInLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Please wait and try again." },
});

const signUpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many account creation attempts. Please wait and try again." },
});

const securityChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many security changes. Please wait before trying again." },
});

function isStrongPassword(password) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

authRouter.get("/session", async (request, response) => {
  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) return response.json({ user: null });
    return response.json({ user: toSafeUser(data.user) });
  } catch (error) {
    console.error("Could not check the Supabase session:", error.message);
    return response.status(500).json({
      message: "The authentication service is not configured correctly.",
    });
  }
});

authRouter.post("/sign-in", signInLimiter, async (request, response) => {
  const email = typeof request.body?.email === "string" ? request.body.email.trim() : "";
  const password = typeof request.body?.password === "string" ? request.body.password : "";

  if (!email || !password) {
    return response.status(400).json({ message: "Enter your email address and password." });
  }

  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user || !data.session) {
      return response.status(401).json({
        message: "Email or password is incorrect. Check your details and try again.",
      });
    }

    return response.json({ user: toSafeUser(data.user) });
  } catch (error) {
    console.error("Could not sign in with Supabase:", error.message);
    return response.status(500).json({
      message: "We could not sign you in right now. Please try again shortly.",
    });
  }
});

authRouter.post("/sign-up", signUpLimiter, async (request, response) => {
  const fullName = typeof request.body?.fullName === "string" ? request.body.fullName.trim() : "";
  const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const password = typeof request.body?.password === "string" ? request.body.password : "";

  if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !isStrongPassword(password)) {
    return response.status(400).json({
      message: "Enter a valid name and email, and meet all password requirements.",
    });
  }

  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username: fullName, full_name: fullName },
        emailRedirectTo: clientRedirectUrl(request, "/login"),
      },
    });

    if (error || !data.user || data.user.identities?.length === 0) {
      return response.status(400).json({
        message: "We could not create this account. Check your details or try signing in.",
      });
    }

    const authenticated = Boolean(data.session);
    return response.status(201).json({
      user: toSafeUser(data.user),
      authenticated,
      confirmationRequired: !authenticated,
    });
  } catch (error) {
    console.error("Could not create a Supabase account:", error.message);
    return response.status(500).json({
      message: "We could not create your account right now. Please try again shortly.",
    });
  }
});

authRouter.post("/accept-invitation", signUpLimiter, async (request, response) => {
  const accessToken = typeof request.body?.accessToken === "string" ? request.body.accessToken : "";
  const refreshToken = typeof request.body?.refreshToken === "string" ? request.body.refreshToken : "";
  const tokenHash = typeof request.body?.tokenHash === "string" ? request.body.tokenHash : "";
  const tokenType = request.body?.type;
  const hasSessionTokens = Boolean(accessToken && refreshToken);
  const hasInviteHash = Boolean(tokenHash && tokenType === "invite");
  if (!hasSessionTokens && !hasInviteHash) {
    return response.status(400).json({ message: "This invitation link is incomplete or expired. Ask your workspace owner to send a new one." });
  }

  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = hasInviteHash
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "invite" })
      : await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    if (error || !data.user) {
      return response.status(400).json({ message: "This invitation link has expired. Ask your workspace owner to send a new one." });
    }
    return response.json({ user: toSafeUser(data.user) });
  } catch (error) {
    console.error("Could not accept a team invitation:", error.message);
    return response.status(500).json({ message: "We could not open this invitation right now." });
  }
});

authRouter.post("/set-invitation-password", securityChangeLimiter, requireAuth, async (request, response) => {
  const password = typeof request.body?.password === "string" ? request.body.password : "";
  if (!isStrongPassword(password)) {
    return response.status(400).json({ message: "Use at least 8 characters with uppercase, lowercase, a number, and a symbol." });
  }
  try {
    const { error } = await request.supabase.auth.updateUser({ password });
    if (error) return response.status(400).json({ message: error.message || "We could not save your password." });
    return response.json({ success: true, message: "Password saved. Your workspace is ready." });
  } catch (error) {
    console.error("Could not save an invited member password:", error.message);
    return response.status(500).json({ message: "We could not save your password right now." });
  }
});

authRouter.post("/update-email", securityChangeLimiter, requireAuth, async (request, response) => {
  const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ message: "Enter a valid new email address." });
  }
  if (email === request.user.email?.toLowerCase()) {
    return response.status(400).json({ message: "That is already your account email." });
  }

  try {
    const { data, error } = await request.supabase.auth.updateUser(
      { email },
      { emailRedirectTo: clientRedirectUrl(request, "/login") },
    );
    if (error) {
      return response.status(400).json({ message: error.message || "We could not start the email change." });
    }

    return response.json({
      success: true,
      message: "Confirmation instructions were sent. Confirm the new address before it becomes your sign-in email.",
      user: toSafeUser(data.user),
    });
  } catch (error) {
    console.error("Could not start the account email change:", error.message);
    return response.status(500).json({ message: "We could not change the account email right now." });
  }
});

authRouter.post("/change-password", securityChangeLimiter, requireAuth, async (request, response) => {
  const currentPassword = typeof request.body?.currentPassword === "string" ? request.body.currentPassword : "";
  const newPassword = typeof request.body?.newPassword === "string" ? request.body.newPassword : "";

  if (!currentPassword || !newPassword) {
    return response.status(400).json({ message: "Enter your current password and a new password." });
  }
  if (!isStrongPassword(newPassword)) {
    return response.status(400).json({ message: "Use at least 8 characters with uppercase, lowercase, a number, and a symbol." });
  }
  if (currentPassword === newPassword) {
    return response.status(400).json({ message: "Choose a new password that is different from your current one." });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !publishableKey || !request.user.email) {
    return response.status(500).json({ message: "Password verification is not configured for this account." });
  }

  try {
    const verification = await fetch(supabaseUrl + "/auth/v1/token?grant_type=password", {
      method: "POST",
      cache: "no-store",
      headers: {
        apikey: publishableKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: request.user.email, password: currentPassword }),
    });

    if (!verification.ok) {
      return response.status(401).json({ message: "Your current password is incorrect." });
    }

    const { error } = await request.supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return response.status(400).json({ message: error.message || "We could not update your password." });
    }

    return response.json({ success: true, message: "Your account password was changed successfully." });
  } catch (error) {
    console.error("Could not update the account password:", error.message);
    return response.status(500).json({ message: "We could not change your password right now." });
  }
});

authRouter.post("/sign-out", async (request, response) => {
  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      console.error("Could not sign out from Supabase:", error.message);
      return response.status(500).json({ message: "We could not end this session. Please try again." });
    }
    return response.status(204).end();
  } catch (error) {
    console.error("Could not sign out from Supabase:", error.message);
    return response.status(500).json({ message: "We could not end this session. Please try again." });
  }
});

export default authRouter;
