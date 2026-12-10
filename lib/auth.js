/*
  lib/auth.js — the ONE place that answers "who is logged in?"

  Pages, the navbar and (later) features like bookshelves all call these
  functions instead of talking to Supabase Auth themselves. Keeping the
  check in one spot makes it hard to forget, and easy to change.

  getCurrentUser()  → the logged-in user + their profile, or null.
  requireUser(path) → the same, but sends logged-out visitors to /login.
                      Members-only pages call this ON THE SERVER, so they
                      are protected even if the proxy redirect is skipped.
*/
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/*
  React's cache() means: if the navbar AND the page both ask who's
  logged in during the same page load, Supabase is asked only once.
*/
export const getCurrentUser = cache(async () => {
  const supabase = await createSupabaseServerClient();

  // getClaims() verifies the session's signature, so a fake or edited
  // cookie can't pretend to be someone. ("claims" = facts inside the
  // signed session, like the user's id and email.)
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  // Look up their public profile (created by the sign-up trigger).
  // We pick only the columns we need.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("username, display_name, created_at")
    .eq("id", claims.sub)
    .maybeSingle();

  if (profileError) {
    console.error("Could not load profile:", profileError.message);
  }

  return {
    id: claims.sub,
    email: claims.email,
    profile: profile ?? null,
  };
});

/**
 * Use at the top of members-only pages. `currentPath` is where to come
 * back to after logging in, e.g. requireUser("/bookshelf").
 */
export async function requireUser(currentPath = "/account") {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(currentPath)}`);
  }
  return user;
}
