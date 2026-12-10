/*
  components/books/ReviewsSection.js — the public "Reviews" part of a book
  page, plus the small rating summary under the author's name.

  Both are Server Components that only show public information from
  lib/reviews.js: a display name or @username, stars, date and text.
  Internal user ids are never put on the page.
  React shows review text as plain text, so any HTML someone types is
  displayed as-is, never run.
*/
import StarRating from "@/components/StarRating";

/** "★★★★☆ 4.5 · 2 reviews" (or "No reviews yet"), under the author. */
export function RatingSummary({ summary }) {
  if (!summary) return null;

  if (summary.count === 0) {
    return (
      <p className="mt-3 text-sm text-brown-500">
        <a href="#reviews" className="underline-offset-4 hover:text-olive-700 hover:underline">
          No reviews yet
        </a>
      </p>
    );
  }

  const average = summary.average.toFixed(1);
  const reviews = `${summary.count} ${summary.count === 1 ? "review" : "reviews"}`;
  return (
    <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-brown-700">
      <span aria-hidden="true">
        <StarRating rating={Math.round(summary.average)} />
      </span>
      <span className="font-semibold text-brown-900" aria-hidden="true">
        {average}
      </span>
      <span className="sr-only">Average rating {average} out of 5 from</span>
      <a href="#reviews" className="underline-offset-4 hover:text-olive-700 hover:underline">
        <span aria-hidden="true">· </span>
        {reviews}
      </a>
    </p>
  );
}

/**
 * The Reviews section. `panel` is the write-a-review area (it depends on
 * who's visiting, so the page passes it in, wrapped in <Suspense>).
 * `summary` is null if reviews couldn't be loaded.
 */
export default function ReviewsSection({ summary, panel }) {
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-16 max-w-3xl scroll-mt-24">
      <h2
        id="reviews-heading"
        className="flex items-baseline gap-3 border-b border-linen pb-3 font-serif text-2xl font-semibold text-brown-900 sm:text-3xl"
      >
        Reviews
        {summary && (
          <span className="rounded-full bg-sage-100 px-2.5 py-0.5 font-sans text-sm font-medium text-olive-700">
            {summary.count}
            <span className="sr-only"> {summary.count === 1 ? "review" : "reviews"}</span>
          </span>
        )}
      </h2>

      <div className="mt-6">{panel}</div>

      {!summary ? (
        <p className="mt-6 rounded-2xl border border-dashed border-linen bg-cream/60 px-5 py-6 text-center text-sm text-brown-500">
          We couldn&apos;t load reviews right now. Please try again in a moment.
        </p>
      ) : summary.count === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-linen bg-cream/60 px-5 py-6 text-center text-sm text-brown-500">
          No reviews yet. Be the first to share what you thought.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {summary.reviews.map((review) => (
            <li key={review.id}>
              <article className="rounded-2xl border border-linen bg-cream/70 px-5 py-4">
                <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <p className="font-semibold break-words text-brown-900">{review.reviewer}</p>
                  <span className="sr-only">
                    rated it {review.rating} out of 5 {review.rating === 1 ? "star" : "stars"}
                  </span>
                  <span aria-hidden="true">
                    <StarRating rating={review.rating} />
                  </span>
                </header>
                <p className="mt-0.5 text-xs text-brown-500">
                  {review.date}
                  {review.edited && " · edited"}
                </p>
                {review.body && (
                  <p className="mt-3 leading-relaxed break-words whitespace-pre-line text-brown-700">
                    {review.body}
                  </p>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
