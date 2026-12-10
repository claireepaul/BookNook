/*
  components/books/ShelfPanel.js — the "Your shelf" card on a book page.

  It runs on the server and depends on who is visiting, so the book page
  wraps it in <Suspense> (the book itself stays pre-built and fast):
    • logged out → an invitation to sign in, which brings them straight
      back to this book afterwards (/login?next=/books/9);
    • logged in  → the shelf buttons (ShelfButtons.js), showing which
      shelf the book is on now, if any.
*/
import Link from "next/link";
import ShelfButtons from "@/components/books/ShelfButtons";
import { ShelfIcon } from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";
import { getShelfForBook } from "@/lib/bookshelf";

export default async function ShelfPanel({ bookId }) {
  const user = await getCurrentUser();

  return (
    <section
      aria-labelledby="shelf-heading"
      className="mt-8 max-w-md rounded-2xl border border-linen bg-cream/70 px-5 py-5"
    >
      <h2 id="shelf-heading" className="flex items-center gap-2 font-serif text-xl font-semibold text-brown-900">
        <ShelfIcon className="h-5 w-5 text-olive-700" />
        Your shelf
      </h2>

      <div className="mt-3">
        {user ? (
          <ShelfButtons bookId={bookId} current={await getShelfForBook(user.id, bookId)} />
        ) : (
          <SignInInvite bookId={bookId} />
        )}
      </div>
    </section>
  );
}

function SignInInvite({ bookId }) {
  const loginUrl = `/login?${new URLSearchParams({ next: `/books/${bookId}` })}`;
  return (
    <>
      <p className="text-sm leading-relaxed text-brown-700">
        Want to keep track of this book? Sign in to add it to your Want to Read, Currently
        Reading or Read shelf.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          href={loginUrl}
          className="rounded-full bg-olive-500 px-5 py-2 text-sm font-medium text-cream shadow-sm transition hover:bg-olive-700"
        >
          Sign in to add it to your shelf
        </Link>
        <Link href="/signup" className="text-sm font-medium text-olive-700 underline-offset-4 hover:underline">
          New here? Create an account
        </Link>
      </div>
    </>
  );
}

/** Placeholder while we check who's visiting. */
export function ShelfPanelSkeleton() {
  return (
    <div
      className="mt-8 h-36 max-w-md animate-pulse rounded-2xl border border-linen bg-parchment/70"
      aria-hidden="true"
    />
  );
}
