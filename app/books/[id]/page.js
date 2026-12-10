/*
  app/books/[id]/page.js — one book's own page, e.g. /books/9. Open to everyone.

  The folder name [id] (with square brackets) makes this a "dynamic route":
  one page file serves every book, and Next.js hands us the number from
  the address as `params.id`.

  This page:
    1. checks the id looks like a real book id (lib/books.js → parseBookId),
    2. asks lib/books.js for that book (getBook), and
    3. shows its cover, title, author, genre and any extra details.
  No such book? notFound() shows app/books/[id]/not-found.js instead.

  Missing details (description, pages, year) are simply left out, so the
  page never shows empty sections. They appear on their own once they're
  filled in on Supabase.

  Below the details, the "Your shelf" card (components/books/ShelfPanel.js)
  lets logged-in readers add the book to a shelf or move it. Under the
  book, the Reviews section (components/books/ReviewsSection.js) shows
  everyone's reviews, and lets logged-in readers write or edit their own.
*/
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookCover from "@/components/BookCover";
import ReviewPanel, { ReviewPanelSkeleton } from "@/components/books/ReviewPanel";
import ReviewsSection, { RatingSummary } from "@/components/books/ReviewsSection";
import ShelfPanel, { ShelfPanelSkeleton } from "@/components/books/ShelfPanel";
import { ArrowRightIcon } from "@/components/icons";
import { getBook, getCatalog, parseBookId } from "@/lib/books";
import { getBookReviews } from "@/lib/reviews";

/*
  Build every book's page ahead of time (when you run `npm run build`), so
  they open instantly. A book added later is built the first time someone
  visits it, then kept. Next.js needs at least one id here, so an empty
  catalog falls back to "1" (which then shows the not-found page).
  If the catalog can't be loaded (e.g. Supabase is down), we use the same
  fallback, so the page itself can show the friendly error.js message.
*/
export async function generateStaticParams() {
  try {
    const books = await getCatalog();
    if (books.length > 0) return books.map((book) => ({ id: String(book.id) }));
  } catch (error) {
    console.error("generateStaticParams: could not list books:", error.message);
  }
  return [{ id: "1" }];
}

// The browser tab title, e.g. "Jane Eyre by Charlotte Brontë · BookNook".
export async function generateMetadata({ params }) {
  const { id } = await params;
  const bookId = parseBookId(id);
  try {
    const book = bookId ? await getBook(bookId) : null;
    if (!book) return { title: "Book not found" };
    return { title: `${book.title} by ${book.author}` };
  } catch {
    // Supabase trouble: the page shows error.js; give the tab a plain title.
    return { title: "Book details" };
  }
}

/*
  The page frame (background, "Back to Discover") is the same for every
  book, so it's ready instantly. The book itself depends on the id in the
  address, so it sits inside <Suspense>. That lets Next.js reuse one
  prefetched frame for every book link, and show BookDetailsSkeleton for a
  moment if a book isn't loaded yet.
*/
export default function BookPage({ params }) {
  return (
    <section className="relative overflow-hidden">
      {/* Soft decorative color blobs, like the homepage and Discover */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-sage-300/40 blur-3xl" />
        <div className="absolute top-60 -right-32 h-96 w-96 rounded-full bg-brown-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-brown-700 transition hover:bg-parchment hover:text-brown-900"
        >
          <ArrowRightIcon className="h-4 w-4 rotate-180" />
          Back to Discover
        </Link>

        <Suspense fallback={<BookDetailsSkeleton />}>
          <BookDetails params={params} />
        </Suspense>
      </div>
    </section>
  );
}

async function BookDetails({ params }) {
  const { id } = await params;
  const bookId = parseBookId(id);
  if (!bookId) notFound();

  const book = await getBook(bookId);
  if (!book) notFound();

  // Reviews are a bonus: if they can't load, the book still shows.
  const reviewSummary = await getBookReviews(bookId).catch(() => null);

  // Only the details this book actually has.
  const details = [
    { label: "Published", value: book.publishedYear },
    { label: "Pages", value: book.pageCount?.toLocaleString("en-US") },
    { label: "ISBN", value: book.isbn },
  ].filter((detail) => detail.value != null && detail.value !== "");

  return (
    <>
      <article className="mt-6 grid items-start gap-8 sm:mt-8 md:grid-cols-[auto_1fr] md:gap-12">
        {/* Cover: centered above the text on phones, on the left on wider screens */}
        <div className="mx-auto w-48 sm:w-56 md:mx-0 lg:w-64">
          <BookCover book={book} className="w-full" />
        </div>

        <div className="min-w-0">
          {book.genre && (
            <p>
              <span className="sr-only">Genre: </span>
              <span className="inline-block rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold tracking-wider text-olive-700 uppercase">
                {book.genre}
              </span>
            </p>
          )}

          <h1 className="mt-4 font-serif text-4xl leading-tight font-semibold break-words text-brown-900 sm:text-5xl">
            {book.title}
          </h1>
          <p className="mt-3 text-lg text-brown-700 sm:text-xl">
            by <span className="font-medium text-brown-900">{book.author}</span>
          </p>
          <RatingSummary summary={reviewSummary} />

          {details.length > 0 && (
            <dl className="mt-8 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-2xl border border-linen bg-cream/70 px-5 py-4 text-sm">
              {details.map((detail) => (
                <div key={detail.label} className="contents">
                  <dt className="text-brown-500">{detail.label}</dt>
                  <dd className="font-medium break-words text-brown-900">{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* Add to / move between shelves. It depends on who's visiting, so it
              has its own <Suspense>: the book above stays pre-built and fast. */}
          <Suspense fallback={<ShelfPanelSkeleton />}>
            <ShelfPanel bookId={book.id} />
          </Suspense>

          {book.description && (
            <section className="mt-10 max-w-2xl" aria-labelledby="about-heading">
              <h2 id="about-heading" className="font-serif text-2xl font-semibold text-brown-900">
                About this book
              </h2>
              {/* whitespace-pre-line keeps paragraph breaks from Supabase */}
              <p className="mt-3 leading-relaxed whitespace-pre-line text-brown-700">
                {book.description}
              </p>
            </section>
          )}
        </div>
      </article>

      {/* Everyone's reviews. The write-a-review area depends on who's
          visiting, so it has its own <Suspense>, like the shelf card. */}
      <ReviewsSection
        summary={reviewSummary}
        panel={
          <Suspense fallback={<ReviewPanelSkeleton />}>
            <ReviewPanel bookId={book.id} />
          </Suspense>
        }
      />
    </>
  );
}

/** Placeholder cover, label, title and author, shown while a book loads. */
function BookDetailsSkeleton() {
  return (
    <div
      className="mt-6 grid items-start gap-8 sm:mt-8 md:grid-cols-[auto_1fr] md:gap-12"
      aria-busy="true"
    >
      <span className="sr-only">Loading book…</span>
      <div
        className="mx-auto aspect-[2/3] w-48 animate-pulse rounded-[2px_4px_4px_2px] bg-linen sm:w-56 md:mx-0 lg:w-64"
        aria-hidden="true"
      />
      <div aria-hidden="true">
        <div className="h-6 w-24 animate-pulse rounded-full bg-sage-100" />
        <div className="mt-4 h-12 w-3/4 animate-pulse rounded-lg bg-parchment" />
        <div className="mt-4 h-6 w-1/2 animate-pulse rounded bg-parchment" />
        <div className="mt-8 h-16 w-full max-w-md animate-pulse rounded-2xl bg-parchment" />
      </div>
    </div>
  );
}
