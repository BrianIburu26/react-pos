import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
} from "@supabase/ssr";
import process from "node:process";

export function createRequestSupabaseClient(request, response) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase URL and publishable key must be configured.");
  }

  const isProduction = process.env.NODE_ENV === "production";

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.cookie ?? "");
      },
      setAll(cookiesToSet, cacheHeaders = {}) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.append(
            "Set-Cookie",
            serializeCookieHeader(name, value, {
              ...options,
              httpOnly: true,
              secure: isProduction,
              sameSite: "lax",
              path: "/",
            }),
          );
        });

        for (const [name, value] of Object.entries(cacheHeaders)) {
          response.setHeader(name, value);
        }
      },
    },
  });
}

export function toSafeUser(user) {
  return {
    id: user.id,
    email: user.email,
    user_metadata: {
      username:
        user.user_metadata?.username ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        null,
      full_name:
        user.user_metadata?.full_name || user.user_metadata?.name || null,
    },
  };
}
