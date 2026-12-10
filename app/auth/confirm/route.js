/*
  app/auth/confirm/route.js — where the "Confirm your email" link lands.

  A Route Handler is a URL that runs server code instead of showing a page.

  How Supabase's DEFAULT confirmation email works (the one we use):
    1. The link in the email goes to Supabase's own server first.
    2. Supabase CONFIRMS the email address right there.
    3. It then sends the browser here, to /auth/confirm, with a one-time
       code:  /auth/confirm?code=…&sb_flow_id=…
    4. We swap that code for a login session ("PKCE code exchange").
       The swap only works with a secret (the "code verifier") that was
       saved in a cookie by the browser used to sign up.

  So:
    • Same browser as sign-up   → confirmed AND signed in → /account
    • Different browser/device  → confirmed, but that browser lacks the
                                  secret → "Your email is confirmed, please
                                  sign in" on /login
    • Expired or used link      → friendly error on /login

  We also still accept token_hash links, in case a custom email template
  is used one day. They need no secret, so they work in any browser.
*/
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Only email-confirmation token_hash links are accepted here for now.
const TOKEN_HASH_TYPES = ["email", "signup"];

const SUCCESS = "/account?welcome=1";
const CONFIRMED_PLEASE_SIGN_IN = "/login?confirmed=1";
const LINK_PROBLEM = "/login?error=confirm";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  // 1. Supabase couldn't confirm the link (expired, already used…) and
  //    sent us an error instead of a code.
  if (searchParams.get("error") || searchParams.get("error_code")) {
    console.warn(
      "Email confirmation link rejected by Supabase:",
      searchParams.get("error_code") ?? searchParams.get("error")
    );
    redirect(LINK_PROBLEM);
  }

  // 2. Default Supabase email: exchange the one-time code for a session.
  const code = searchParams.get("code");
  if (code) {
    // The flow id picks the matching secret if this browser signed up
    // more than once (see appendPkceFlowIdToRedirects in lib/supabase/server.js).
    const flowId = searchParams.get("sb_flow_id");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(
      code,
      flowId ? { flowId } : undefined
    );

    if (!error) redirect(SUCCESS);

    // No secret in this browser = the link was opened somewhere other
    // than where they signed up. Supabase had already confirmed the email
    // before sending them here, so they just need to sign in.
    if (error.code === "pkce_code_verifier_not_found") {
      redirect(CONFIRMED_PLEASE_SIGN_IN);
    }

    console.warn("Email confirmation code exchange failed:", error.code, error.message);
    redirect(LINK_PROBLEM);
  }

  // 3. Custom-template link: verify the token_hash directly.
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  if (tokenHash && TOKEN_HASH_TYPES.includes(type)) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) redirect(SUCCESS);
    console.warn("Email confirmation failed:", error.code, error.message);
  }

  // Nothing usable in the link.
  redirect(LINK_PROBLEM);
}
