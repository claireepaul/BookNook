/*
  app/login/page.js — the "Welcome back" sign-in page (/login).

  The URL can carry these optional extras:
    ?next=/bookshelf   where to go after signing in
    ?error=confirm     shown when an email link was invalid or expired
    ?confirmed=1       shown when the email was confirmed in another browser
  Reading the URL and the login cookie happens per visitor, so that part
  sits inside <Suspense> while the card frame appears instantly.
*/
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthCard, { AuthCardSkeleton } from "@/components/auth/AuthCard";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth";
import { isProtectedPath } from "@/lib/navigation";
import { safeNextPath } from "@/lib/validation";

export const metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }) {
  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Sign in to BookNook"
      subtitle="Your shelves have missed you."
    >
      <Suspense fallback={<AuthCardSkeleton rows={2} />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginContent({ searchParams }) {
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : undefined);

  // Already signed in? Skip the form.
  if (await getCurrentUser()) redirect(next);

  let notice = null;
  if (params.error === "confirm") {
    notice = {
      tone: "error",
      text: "That confirmation link is invalid or has expired. If you already confirmed your email, just sign in. Otherwise, sign up again for a new link.",
    };
  } else if (params.confirmed === "1") {
    // The email link was opened in a different browser than sign-up
    // (see app/auth/confirm/route.js).
    notice = { tone: "info", text: "Your email is confirmed. Please sign in to continue." };
  } else if (params.next && (isProtectedPath(next.split("?")[0]) || next.startsWith("/books/"))) {
    // Sent here from a members-only page, or from "Sign in to add it to
    // your shelf" on a book page.
    notice = { tone: "info", text: "Please sign in to continue." };
  }

  return <LoginForm next={next} notice={notice} />;
}
