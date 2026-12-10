/*
  app/auth/actions.js — Server Actions for signing up, logging in and out.

  "use server" means these functions ALWAYS run on the server, never in
  the browser, even though the forms call them directly. That matters
  because:
    • the server re-checks every field (browser checks can be bypassed);
    • the password goes straight to Supabase Auth and nowhere else: we
      never store it, log it, or send it back to the browser.

  Each action returns a small "state" object the form uses to show
  messages, e.g. { errors: { email: "..." }, values: { email: "..." } }.
  Notice that `values` never includes the password.
*/
"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrustedOrigin } from "@/lib/site-url";
import {
  normalizeUsername,
  safeNextPath,
  validateLogin,
  validateSignup,
} from "@/lib/validation";

const GENERIC_ERROR = "Something went wrong on our side. Please try again in a moment.";

// ---------------------------------------------------------------------
// Sign up
// ---------------------------------------------------------------------
export async function signup(previousState, formData) {
  const username = normalizeUsername(formData.get("username"));
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const values = { username, email }; // what we send back (no password!)

  // 1. Check the fields with the same rules the form uses.
  const errors = validateSignup({ username, email, password });
  if (Object.keys(errors).length > 0) return { errors, values };

  const supabase = await createSupabaseServerClient();

  // 2. Is the username free? Profiles are public to read, so this works
  //    before logging in. It lets us show a friendly message, because if
  //    the database trigger rejects a taken name, Supabase only reports
  //    a vague "Database error saving new user".
  const { data: existing, error: lookupError } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (lookupError) {
    console.error("Username lookup failed:", lookupError.message);
    return { message: GENERIC_ERROR, values };
  }
  if (existing) {
    return { errors: { username: "That username is taken. Try another one." }, values };
  }

  // 3. Where the confirmation email's link should bring them back to.
  //    Only a trusted BookNook address is used (see lib/site-url.js).
  const origin = await getTrustedOrigin();
  if (!origin) {
    console.error("Sign-up: no trusted site address. Set SITE_URL in the environment.");
    return { message: GENERIC_ERROR, values };
  }

  // 4. Create the account. `data.username` is saved by Supabase on the
  //    new user, where our handle_new_user trigger reads it to create
  //    the profile. Supabase's default email will link through its own
  //    server (which confirms the email) and then on to emailRedirectTo.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
      emailRedirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    return { ...signupErrorMessage(error), values };
  }

  // 5a. Email confirmation is ON (the default): no session yet.
  //     Ask them to check their inbox. (If the email already had an
  //     account, Supabase deliberately behaves the same way, so strangers
  //     can't use this form to discover who has an account.)
  if (!data.session) {
    return { checkEmail: true, values };
  }

  // 5b. Email confirmation is OFF: they're logged in already.
  redirect("/account");
}

function signupErrorMessage(error) {
  // The trigger rejected the username: almost always because someone
  // claimed it in the moment between our check and the sign-up.
  if (error.message?.includes("Database error saving new user")) {
    return { errors: { username: "That username was just taken. Please choose another." } };
  }
  switch (error.code) {
    case "weak_password":
      return { errors: { password: "Please choose a stronger password." } };
    case "email_address_invalid":
      return { errors: { email: "That email address can't be used. Try another." } };
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return { message: "Too many sign-up attempts right now. Please wait a few minutes and try again." };
    case "signup_disabled":
      return { message: "New sign-ups are turned off at the moment." };
    default:
      console.error("Sign-up failed:", error.code, error.message);
      return { message: GENERIC_ERROR };
  }
}

// ---------------------------------------------------------------------
// Log in
// ---------------------------------------------------------------------
export async function login(previousState, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"));
  const values = { email };

  const errors = validateLogin({ email, password });
  if (Object.keys(errors).length > 0) return { errors, values };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    switch (error.code) {
      case "invalid_credentials":
        // Same message whether the email or the password was wrong, so
        // nobody can test which emails have accounts.
        return { message: "That email and password don't match. Please try again.", values };
      case "email_not_confirmed":
        return {
          message: "Please confirm your email first: open the link we sent to your inbox.",
          values,
        };
      case "over_request_rate_limit":
        return { message: "Too many attempts. Please wait a few minutes and try again.", values };
      default:
        console.error("Login failed:", error.code, error.message);
        return { message: GENERIC_ERROR, values };
    }
  }

  // Logged in! The session cookies were saved by createSupabaseServerClient.
  // Changing cookies in a Server Action also tells Next.js to refresh the
  // page data, so the navbar updates to show the username.
  redirect(next);
}

// ---------------------------------------------------------------------
// Log out
// ---------------------------------------------------------------------
export async function logout() {
  const supabase = await createSupabaseServerClient();
  // scope "local" = log out of THIS browser only, not your other devices.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
