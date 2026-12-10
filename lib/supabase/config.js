/*
  lib/supabase/config.js — reads the two PUBLIC Supabase settings.

  Both values come from .env.local (on your Mac) or from Vercel's
  environment settings (later). They are safe to be public: the
  publishable key can only do what our Row Level Security rules allow.
  The SECRET / service_role key must never be used in this project.
*/
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local (see .env.example), " +
        "then restart the dev server."
    );
  }

  return { url, publishableKey };
}
