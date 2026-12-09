/*
  lib/supabase/public.js — a read-only, logged-out connection to Supabase.

  Use this ONLY for data that every visitor is allowed to see, such as the
  book catalog and the homepage collections. It never signs anyone in, so
  Supabase treats every request as a logged-out visitor, and our Row Level
  Security policies decide what it can read.

  (Logged-in features like My Bookshelf will get a separate helper in the
  authentication stage, because they need to know who the user is.)

  The two values come from .env.local (see .env.example). Both are designed
  to be public. The SECRET / service_role key must never be used here.
*/
import { createClient } from "@supabase/supabase-js";

export function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Stop with a clear message instead of a confusing network error.
  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local (see .env.example), " +
        "then restart the dev server."
    );
  }

  return createClient(url, publishableKey, {
    auth: {
      // This client never logs in, so it has no session to save or refresh.
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
