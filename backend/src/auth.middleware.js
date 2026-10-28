import { createRequestSupabaseClient } from "./supabase-server.js";

export async function requireAuth(request, response, next) {
  try {
    const supabase = createRequestSupabaseClient(request, response);
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return response.status(401).json({ message: "Sign in to continue." });
    }

    request.user = data.user;
    request.supabase = supabase;
    return next();
  } catch (error) {
    console.error("Could not verify the authenticated user:", error.message);
    return response.status(500).json({
      message: "The authentication service is not available right now.",
    });
  }
}
