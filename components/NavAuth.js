/*
  components/NavAuth.js — the sign-in / account area of the navbar.

  This is a SERVER component: it checks the login cookie on the server
  (lib/auth.js), so the right buttons arrive already in the HTML, with no
  flash of "Sign in" for someone who's logged in.

  app/layout.js wraps it in <Suspense>, which lets the rest of every page
  (including the cached homepage bookcase) appear immediately while this
  small part is filled in per visitor.

  variant="bar"  → compact buttons on the right of the top bar
  variant="menu" → full-width buttons inside the mobile menu
*/
import Link from "next/link";
import { logout } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/auth";

export default async function NavAuth({ variant = "bar" }) {
  const user = await getCurrentUser();
  const username = user?.profile?.username;

  if (variant === "menu") {
    return user ? (
      <div className="space-y-2">
        <p className="px-4 text-sm text-brown-500">
          Signed in as <span className="font-medium text-brown-900">@{username ?? "reader"}</span>
        </p>
        <Link href="/account" className="block rounded-full px-4 py-2 text-sm font-medium text-brown-700 hover:bg-parchment hover:text-brown-900">
          My account
        </Link>
        <form action={logout}>
          <button type="submit" className="w-full rounded-full px-4 py-2 text-left text-sm font-medium text-brown-700 hover:bg-parchment hover:text-brown-900">
            Log out
          </button>
        </form>
      </div>
    ) : (
      <div className="flex gap-2 px-1">
        <Link href="/login" className="flex-1 rounded-full border border-brown-300 px-4 py-2 text-center text-sm font-medium text-brown-900 hover:bg-parchment">
          Sign in
        </Link>
        <Link href="/signup" className="flex-1 rounded-full bg-olive-500 px-4 py-2 text-center text-sm font-medium text-cream hover:bg-olive-700">
          Sign up
        </Link>
      </div>
    );
  }

  // variant === "bar"
  if (!user) {
    return (
      <div className="hidden items-center gap-1 sm:flex">
        <Link href="/signup" className="hidden rounded-full px-3 py-2 text-sm font-medium text-brown-700 hover:bg-parchment hover:text-brown-900 lg:block">
          Sign up
        </Link>
        <Link href="/login" className="rounded-full bg-olive-500 px-4 py-2 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-olive-700">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-1 sm:flex">
      <Link
        href="/account"
        title="My account"
        className="flex items-center gap-2 rounded-full border border-linen bg-white/60 py-1 pr-3 pl-1 text-sm font-medium text-brown-900 transition-colors hover:bg-parchment"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-sage-300 font-serif text-sm font-semibold text-olive-900 uppercase">
          {(username ?? "?").charAt(0)}
        </span>
        <span className="max-w-[9rem] truncate">@{username ?? "reader"}</span>
      </Link>
      <form action={logout} className="hidden lg:block">
        <button type="submit" className="rounded-full px-3 py-2 text-sm font-medium text-brown-700 hover:bg-parchment hover:text-brown-900">
          Log out
        </button>
      </form>
    </div>
  );
}

/** Same-size empty space shown for a moment while NavAuth loads. */
export function NavAuthPlaceholder() {
  return <div className="hidden h-9 w-20 sm:block" aria-hidden="true" />;
}
