/*
  app/signup/page.js — the "Create your account" page (/signup).

  The card's frame is static (built ahead of time, appears instantly).
  The part inside <Suspense> runs per visitor: it checks whether you're
  already logged in (reading your login cookie) and, if so, sends you to
  your account page instead of showing the form.
*/
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthCard, { AuthCardSkeleton } from "@/components/auth/AuthCard";
import SignupForm from "@/components/auth/SignupForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Create your account" };

export default function SignupPage() {
  return (
    <AuthCard
      eyebrow="Join BookNook"
      title="Create your account"
      subtitle="Pull up a chair. Your shelves, goals and reviews will live here."
    >
      <Suspense fallback={<AuthCardSkeleton rows={3} />}>
        <SignupContent />
      </Suspense>
    </AuthCard>
  );
}

async function SignupContent() {
  if (await getCurrentUser()) redirect("/account");
  return <SignupForm />;
}
