/*
  lib/supabase/proxy.js — keeps logins fresh before every page loads.

  Login sessions expire after a while (about an hour) for safety, and
  Supabase swaps them for fresh ones using a "refresh token". This helper
  runs in proxy.js (see the project root), BEFORE each page renders:

    1. It asks Supabase to check the session cookie, refreshing it if needed.
    2. It saves any new cookies on BOTH the request (so the page sees them
       right away) and the response (so the browser keeps them).
    3. It sends logged-out visitors away from members-only pages.

  Step 3 is only a quick first check for a smoother experience. The real
  protection happens on the server inside each protected page
  (see lib/auth.js → requireUser), so pages stay safe even if this
  redirect were skipped.
*/
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { isProtectedPath } from "@/lib/navigation";

export async function updateSession(request) {
  const { url, publishableKey } = getSupabaseConfig();

  // By default, let the request continue to the page as normal.
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // 1. Update the request, so the page about to render sees the new session.
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        // 2. Rebuild the response with the updated request, then save the
        //    cookies on it so the browser stores them.
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
        // 3. "Don't cache this" headers from Supabase. They stop a shared
        //    cache (like Vercel's CDN) from ever serving one person's
        //    login cookies to somebody else.
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value)
        );
      },
    },
  });

  // getClaims() checks the session's signature, so a fake or edited
  // cookie is rejected. Don't put other code between createServerClient
  // and this call: it is what triggers the refresh above.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims?.sub);

  const { pathname, search } = request.nextUrl;
  if (!isLoggedIn && isProtectedPath(pathname)) {
    // Send them to /login, remembering where they were headed.
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", pathname + search);

    const redirect = NextResponse.redirect(loginUrl);
    // Keep any cookie changes (e.g. an expired session being cleared).
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    response.headers.forEach((value, key) => {
      if (["cache-control", "expires", "pragma"].includes(key)) {
        redirect.headers.set(key, value);
      }
    });
    return redirect;
  }

  return response;
}
