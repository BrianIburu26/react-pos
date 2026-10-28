import { Router } from "express";
import rateLimit from "express-rate-limit";
import { createRequestSupabaseClient, toSafeUser } from "./supabase-server.js";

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
authRouter.get("/session", async (request, response) => {
  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return response.json({ user: null });
    }

    return response.json({ user: toSafeUser(data.user) });
  } catch (error) {
    console.error("Could not check the Supabase session:", error.message);
    return response.status(500).json({
      message: "The authentication service is not configured correctly.",
    });
  }
});

authRouter.post("/sign-in", signInLimiter, async (request, response) => {
  const email = typeof request.body?.email === "string"
    ? request.body.email.trim()
    : "";
  const password = typeof request.body?.password === "string"
    ? request.body.password
    : "";

  if (!email || !password) {
    return response.status(400).json({
      message: "Enter your email address and password.",
    });
  }

  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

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
  const fullName =
    typeof request.body?.fullName === "string"
      ? request.body.fullName.trim()
      : "";
  const email =
    typeof request.body?.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof request.body?.password === "string"
      ? request.body.password
      : "";

  const passwordIsStrong =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  if (
    fullName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !passwordIsStrong
  ) {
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
        data: { full_name: fullName },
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
authRouter.post("/sign-out", async (request, response) => {
  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      console.error("Could not sign out from Supabase:", error.message);
      return response.status(500).json({
        message: "We could not end this session. Please try again.",
      });
    }

    return response.status(204).end();
  } catch (error) {
    console.error("Could not sign out from Supabase:", error.message);
    return response.status(500).json({
      message: "We could not end this session. Please try again.",
    });
  }
});

export default authRouter;

