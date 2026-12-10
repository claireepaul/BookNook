/*
  app/account/page.js — "My account" (/account), members only.

  Shows the profile that the sign-up trigger created in the `profiles`
  table, plus the email from Supabase Auth. Read-only for now; editing
  comes in a later stage.

  requireUser() runs on the server: logged-out visitors are sent to
  /login before anything personal is rendered.
*/
import { Suspense } from "react";
import AuthCard, { AuthCardSkeleton } from "@/components/auth/AuthCard";
import { FormMessage } from "@/components/auth/FormParts";
import { logout } from "@/app/auth/actions";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "My account" };

export default function AccountPage({ searchParams }) {
  return (
    <AuthCard eyebrow="Your nook" title="My account">
      <Suspense fallback={<AuthCardSkeleton rows={3} />}>
        <AccountDetails searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function AccountDetails({ searchParams }) {
  const user = await requireUser("/account");
  const { welcome } = await searchParams;
  const profile = user.profile;

  return (
    <div className="space-y-6">
      {welcome === "1" && (
        <FormMessage tone="info">Your email is confirmed. Welcome to BookNook!</FormMessage>
      )}

      {profile ? (
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-sage-300 font-serif text-2xl font-semibold text-olive-900 uppercase">
            {profile.username.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-serif text-xl font-semibold text-brown-900">
              {profile.display_name || profile.username}
            </p>
            <p className="truncate text-brown-500">@{profile.username}</p>
          </div>
        </div>
      ) : (
        <FormMessage>
          We couldn&apos;t load your profile just now. Please refresh the page.
        </FormMessage>
      )}

      <dl className="divide-y divide-linen rounded-2xl border border-linen bg-cream/60 text-sm">
        <Detail label="Email" value={user.email} />
        {profile && <Detail label="Username" value={`@${profile.username}`} />}
        {profile && <Detail label="Member since" value={formatDate(profile.created_at)} />}
      </dl>

      <p className="text-center text-sm text-brown-500">
        Profile editing is coming in a later stage ✦
      </p>

      <form action={logout}>
        <button
          type="submit"
          className="w-full rounded-full border border-brown-300 px-6 py-2.5 font-medium text-brown-900 transition hover:bg-parchment"
        >
          Log out
        </button>
      </form>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-brown-500">{label}</dt>
      <dd className="truncate font-medium text-brown-900">{value}</dd>
    </div>
  );
}

// "2026-12-09T15:04:00+00:00" → "December 9, 2026"
function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
