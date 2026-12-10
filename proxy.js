/*
  proxy.js — runs before every page request (Next.js 16's new name for
  "middleware"). Its only job here is to keep Supabase logins fresh and
  do a quick logged-out redirect for members-only pages.
  The details live in lib/supabase/proxy.js.
*/
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request) {
  return updateSession(request);
}

// Skip files that never need a login check (images, fonts, build files),
// so the proxy only runs for actual pages and form submissions.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
