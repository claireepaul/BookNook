/*
  lib/supabase/server.js — a Supabase connection that knows WHO is visiting.

  How logins are remembered:
    When you log in, Supabase gives the browser a "session" (a signed
    pass that proves who you are). @supabase/ssr keeps that session in
    cookies, so every request the browser makes carries it automatically.

  This file creates a Supabase connection that reads those cookies, so
  database requests run AS the logged-in user and our Row Level Security
  rules can tell whose data is whose.

  Use it in Server Components, Server Actions and Route Handlers.
  Create a NEW one for every request (never share one between visitors).

  Compare with lib/supabase/public.js: that one ignores cookies on
  purpose, so the homepage bookcase can be cached and shared by everyone.
*/
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function createSupabaseServerClient() {
  const { url, publishableKey } = getSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    auth: {
      experimental: {
        /*
          Sign-up confirmation (PKCE): when someone signs up, the browser
          stores a secret "code verifier" in a cookie, and the confirmation
          link later brings back a one-time code that only that secret can
          unlock. This setting adds a "flow id" (sb_flow_id) to the link,
          so app/auth/confirm/route.js can pick the RIGHT secret, even if
          the person signed up more than once and clicks an older email.
          (Off by default in @supabase/auth-js 2.120. It needs the
          wildcard redirect URL "http://localhost:3000/**" in Supabase.)
        */
        appendPkceFlowIdToRedirects: true,
      },
    },
    cookies: {
      // Give Supabase the cookies the browser sent with this request.
      getAll() {
        return cookieStore.getAll();
      },
      // Supabase calls this when the session changes (log in, log out,
      // or a refreshed pass). Server Actions and Route Handlers are
      // allowed to save cookies; Server Components are not, which is
      // fine, because proxy.js already refreshes sessions before pages
      // render. So we simply ignore the error in that case.
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component: safe to ignore (see above).
        }
      },
    },
  });
}
