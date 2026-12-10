/*
  app/bookshelf/page.js — My Bookshelf (/bookshelf), members only.

  Shows the logged-in reader's books in three shelves: Want to Read,
  Currently Reading and Read. Books are added or moved from each book's
  own page (the "Your shelf" card).

  How it stays private:
    1. requireUser() checks on the server that someone is signed in;
       logged-out visitors are sent to /login and come back here after.
    2. getMyShelves() uses the logged-in Supabase connection, so Row Level
       Security only returns this reader's own rows.

  The heading is the same for everyone, so it shows instantly; the shelves
  depend on who's visiting, so they load inside <Suspense>.
*/
import { Suspense } from "react";
import Link from "next/link";
import BookGrid, { BookGridSkeleton } from "@/components/BookGrid";
import { ShelfIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth";
import { getMyShelves } from "@/lib/bookshelf";

export const metadata = { title: "My Bookshelf" };

export default function BookshelfPage() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft decorative color blobs, like Discover */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-sage-300/40 blur-3xl" />
        <div className="absolute top-60 -left-32 h-96 w-96 rounded-full bg-brown-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        <header className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-1.5 text-xs font-semibold tracking-wider text-olive-700 uppercase">
            <ShelfIcon className="h-4 w-4" />
            Your nook
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight font-semibold text-brown-900 sm:text-5xl">
            My Bookshelf
          </h1>
        </header>

        <Suspense fallback={<ShelvesLoading />}>
          <MyShelves />
        </Suspense>
      </div>
    </section>
  );
}

async function MyShelves() {
  const user = await requireUser("/bookshelf");
  const shelves = await getMyShelves(user.id);
  const total = shelves.reduce((sum, shelf) => sum + shelf.books.length, 0);
  const nook = user.profile?.username
    ? `@${user.profile.username}’s reading nook`
    : "Your reading nook";

  return (
    <>
      <p className="mt-3 text-base leading-relaxed text-brown-700 sm:text-lg">
        {nook} · {total} {total === 1 ? "book" : "books"}
      </p>

      {total === 0 ? (
        <EmptyCard
          title="Your shelves are waiting for their first book"
          text="Find something you'd love to read on Discover, then add it to a shelf from its page."
        />
      ) : (
        <div className="mt-10 space-y-14">
          {shelves.map((shelf) => (
            <section key={shelf.key} aria-labelledby={`shelf-${shelf.key}`}>
              <h2
                id={`shelf-${shelf.key}`}
                className="flex items-baseline gap-3 border-b border-linen pb-3 font-serif text-2xl font-semibold text-brown-900 sm:text-3xl"
              >
                {shelf.label}
                <span className="rounded-full bg-sage-100 px-2.5 py-0.5 font-sans text-sm font-medium text-olive-700">
                  {shelf.books.length}
                  <span className="sr-only"> {shelf.books.length === 1 ? "book" : "books"}</span>
                </span>
              </h2>

              {shelf.books.length > 0 ? (
                <div className="mt-6">
                  <BookGrid books={shelf.books} />
                </div>
              ) : (
                <p className="mt-5 rounded-2xl border border-dashed border-linen bg-cream/60 px-5 py-6 text-center text-sm text-brown-500">
                  Nothing on your {shelf.label} shelf yet.{" "}
                  <Link href="/discover" className="font-medium text-olive-700 underline-offset-4 hover:underline">
                    Browse Discover
                  </Link>
                </p>
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function EmptyCard({ title, text }) {
  return (
    <div className="mx-auto mt-10 flex max-w-md flex-col items-center rounded-3xl border border-linen bg-cream/70 px-6 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage-100 text-olive-700">
        <ShelfIcon className="h-7 w-7" />
      </span>
      <h2 className="mt-5 font-serif text-2xl font-semibold text-brown-900">{title}</h2>
      <p className="mt-2 leading-relaxed text-brown-700">{text}</p>
      <Link
        href="/discover"
        className="mt-6 rounded-full bg-olive-500 px-6 py-2.5 font-medium text-cream transition hover:bg-olive-700"
      >
        Browse Discover
      </Link>
    </div>
  );
}

/** Placeholder line + shelf heading + books, shown while shelves load. */
function ShelvesLoading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading your bookshelf…</span>
      <div className="mt-4 h-5 w-56 animate-pulse rounded bg-parchment" aria-hidden="true" />
      <div className="mt-10 h-9 w-64 animate-pulse rounded-lg bg-parchment" aria-hidden="true" />
      <div className="mt-6">
        <BookGridSkeleton count={6} />
      </div>
    </div>
  );
}
