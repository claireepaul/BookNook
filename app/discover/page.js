/*
  app/discover/page.js — Discover Books (/discover). Open to everyone.

  This page:
    1. asks lib/books.js for the whole catalog (getCatalog),
    2. narrows it down by search text and genre, and
    3. shows it as a grid of BookCards, with a search box and genre chips.

  The address can carry two optional extras, alone or together:
    ?q=austen        books whose title or author contains "austen"
    ?genre=Classic   only that genre's books
  Every link and form on the page keeps the other one, so searching keeps
  the genre and changing genre keeps the search.

  How the page loads quickly:
    • The heading is the same for everyone, so it's ready instantly.
    • The catalog itself is cached (see getCatalog), but the search and
      genre are read from the address on each visit, so that part sits
      inside <Suspense>, which shows a skeleton until it's ready.
  If Supabase can't be reached, app/discover/error.js takes over.

  Book pages and "add to my bookshelf" come in later stages.
*/
import { Suspense } from "react";
import Link from "next/link";
import BookGrid, { BookGridSkeleton } from "@/components/BookGrid";
import GenreFilter from "@/components/discover/GenreFilter";
import SearchBox from "@/components/discover/SearchBox";
import { SearchIcon } from "@/components/icons";
import { getCatalog, listGenres } from "@/lib/books";
import { cleanSearchQuery, discoverUrl, searchBooks } from "@/lib/search";

export const metadata = { title: "Discover Books" };

export default function DiscoverPage({ searchParams }) {
  return (
    <section className="relative overflow-hidden">
      {/* Soft decorative color blobs, like the homepage hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-sage-300/40 blur-3xl" />
        <div className="absolute top-60 -left-32 h-96 w-96 rounded-full bg-brown-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        <header className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-1.5 text-xs font-semibold tracking-wider text-olive-700 uppercase">
            <SearchIcon className="h-4 w-4" />
            Discover
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight font-semibold text-brown-900 sm:text-5xl">
            Browse the BookNook catalog
          </h1>
          <p className="mt-3 text-base leading-relaxed text-brown-700 sm:text-lg">
            Wander the shelves, pick a genre, and find a story that fits your mood.
          </p>
        </header>

        <Suspense fallback={<CatalogLoading />}>
          <Catalog searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Catalog({ searchParams }) {
  const [books, params] = await Promise.all([getCatalog(), searchParams]);
  const genres = listGenres(books);

  // ?genre= and ?q= could be missing, repeated (?genre=a&genre=b) or
  // anything typed by hand, so only a single text value of each is used.
  const selected = typeof params.genre === "string" && params.genre ? params.genre : null;
  const query = cleanSearchQuery(params.q);

  const inGenre = selected ? books.filter((book) => book.genre === selected) : books;
  const shown = searchBooks(inGenre, query);

  // Nothing in the catalog at all (e.g. a brand-new database).
  if (books.length === 0) {
    return (
      <EmptyState
        title="The shelves are empty for now"
        text="No books have been added to the catalog yet. Check back soon!"
      />
    );
  }

  return (
    <div className="mt-8">
      <SearchBox query={query} genre={selected} />

      <div className="mt-5">
        <GenreFilter genres={genres} selected={selected} query={query} total={books.length} />
      </div>

      {/* Read out by screen readers whenever the results change */}
      <p className="mt-6 text-sm break-words text-brown-500" role="status">
        {resultsSummary(shown.length, books.length, query, selected)}
      </p>

      {shown.length > 0 ? (
        <div className="mt-4">
          <BookGrid books={shown} />
        </div>
      ) : query ? (
        // The search found nothing.
        <EmptyState
          title={`No books match “${query}”`}
          text={
            selected
              ? `We couldn't find that title or author in ${selected}. Try another spelling, or search every genre.`
              : "We couldn't find that title or author. Try another spelling or a shorter search."
          }
          actions={[
            { href: discoverUrl({ genre: selected }), label: "Clear search" },
            ...(selected ? [{ href: discoverUrl({ q: query }), label: "Search all genres" }] : []),
          ]}
        />
      ) : (
        // A genre that has no books (e.g. typed into the address by hand).
        <EmptyState
          title="No books in this genre yet"
          text={`We couldn't find any “${selected}” books on our shelves.`}
          actions={[{ href: "/discover", label: "Show all books" }]}
        />
      )}
    </div>
  );
}

// "All 18 books" · "6 books in Classic" · "3 books matching “austen”"
// · "1 book matching “austen” in Classic"
function resultsSummary(count, total, query, genre) {
  if (!query && !genre) return `All ${total} books`;
  const books = `${count} ${count === 1 ? "book" : "books"}`;
  const matching = query ? ` matching “${query}”` : "";
  const inGenre = genre ? ` in ${genre}` : "";
  return `${books}${matching}${inGenre}`;
}

/** Placeholder search box, chips and book grid, shown while the catalog loads. */
function CatalogLoading() {
  return (
    <div className="mt-8">
      <div className="h-11 w-full max-w-xl animate-pulse rounded-full bg-parchment" aria-hidden="true" />
      <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">
        {[16, 20, 18, 24, 20, 28].map((width, i) => (
          <span key={i} className="h-9 animate-pulse rounded-full bg-parchment" style={{ width: `${width * 4}px` }} />
        ))}
      </div>
      <div className="mt-6 h-4 w-28 animate-pulse rounded bg-parchment" aria-hidden="true" />
      <div className="mt-4">
        <BookGridSkeleton />
      </div>
    </div>
  );
}

/** A friendly "nothing here" card. The first action is the main button. */
function EmptyState({ title, text, actions = [] }) {
  return (
    <div className="mx-auto mt-10 flex max-w-md flex-col items-center rounded-3xl border border-linen bg-cream/70 px-6 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage-100 text-olive-700">
        <SearchIcon className="h-7 w-7" />
      </span>
      <h2 className="mt-5 max-w-full font-serif text-2xl font-semibold break-words text-brown-900">
        {title}
      </h2>
      <p className="mt-2 leading-relaxed text-brown-700">{text}</p>
      {actions.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {actions.map((action, i) => (
            <Link
              key={action.href}
              href={action.href}
              scroll={false}
              className={
                i === 0
                  ? "rounded-full bg-olive-500 px-6 py-2.5 font-medium text-cream transition hover:bg-olive-700"
                  : "rounded-full border border-brown-300 px-6 py-2.5 font-medium text-brown-900 transition hover:bg-parchment"
              }
            >
              {action.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
