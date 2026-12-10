/*
  app/community/page.js — Community (/community), open to everyone.

  Shows the 20 newest reviews from BookNook readers, across all books.
  Each card links to that book's Reviews section, where signed-in readers
  can write their own. The page is the same for every visitor (nothing
  personal), so it never needs to check who is signed in.

  The reviews come from lib/reviews.js (getRecentReviews), which is cached
  and refreshed whenever anyone posts or edits a review. While they load
  for the first time, a placeholder is shown; if Supabase can't be reached,
  app/community/error.js is shown instead.
*/
import { Suspense } from "react";
import Link from "next/link";
import ReviewCard from "@/components/community/ReviewCard";
import { ChatIcon } from "@/components/icons";
import { getRecentReviews } from "@/lib/reviews";

export const metadata = { title: "Community & Reviews" };

const RECENT_REVIEWS_LIMIT = 20;

export default function CommunityPage() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft decorative color blobs, like Discover and My Bookshelf */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-sage-300/40 blur-3xl" />
        <div className="absolute top-60 -left-32 h-96 w-96 rounded-full bg-brown-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        <header className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-1.5 text-xs font-semibold tracking-wider text-olive-700 uppercase">
            <ChatIcon className="h-4 w-4" />
            Community
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight font-semibold text-brown-900 sm:text-5xl">
            What readers are saying
          </h1>
          <p className="mt-3 text-base leading-relaxed text-brown-700 sm:text-lg">
            The latest reviews from BookNook readers. Find your next favorite book through
            someone else&apos;s.
          </p>
        </header>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-linen bg-cream/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-brown-700">
            Want to add your voice? Open any book and share a review.
          </p>
          <Link
            href="/discover"
            className="shrink-0 self-start rounded-full bg-olive-500 px-5 py-2 text-sm font-medium text-cream shadow-sm transition hover:bg-olive-700 sm:self-auto"
          >
            Browse Discover
          </Link>
        </div>

        <Suspense fallback={<ReviewsLoading />}>
          <RecentReviews />
        </Suspense>
      </div>
    </section>
  );
}

async function RecentReviews() {
  const reviews = await getRecentReviews(RECENT_REVIEWS_LIMIT);

  if (reviews.length === 0) {
    return (
      <div className="mx-auto mt-12 flex max-w-md flex-col items-center rounded-3xl border border-linen bg-cream/70 px-6 py-12 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage-100 text-olive-700">
          <ChatIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-serif text-2xl font-semibold text-brown-900">
          The conversation hasn&apos;t started yet
        </h2>
        <p className="mt-2 leading-relaxed text-brown-700">
          Be the first to share a review. Pick a book you loved (or didn&apos;t!) and tell other
          readers what you thought.
        </p>
        <Link
          href="/discover"
          className="mt-6 rounded-full bg-olive-500 px-6 py-2.5 font-medium text-cream transition hover:bg-olive-700"
        >
          Browse Discover
        </Link>
      </div>
    );
  }

  return (
    <section aria-labelledby="recent-heading" className="mt-12">
      <h2
        id="recent-heading"
        className="flex items-baseline gap-3 border-b border-linen pb-3 font-serif text-2xl font-semibold text-brown-900 sm:text-3xl"
      >
        Recent reviews
        <span className="rounded-full bg-sage-100 px-2.5 py-0.5 font-sans text-sm font-medium text-olive-700">
          {reviews.length}
          <span className="sr-only"> {reviews.length === 1 ? "review" : "reviews"}</span>
        </span>
      </h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Placeholder cards shown while reviews load for the first time. */
function ReviewsLoading() {
  return (
    <div className="mt-12" aria-busy="true">
      <span className="sr-only">Loading reviews…</span>
      <div className="h-9 w-60 animate-pulse rounded-lg bg-parchment" aria-hidden="true" />
      <div className="mt-6 grid gap-4 md:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex gap-4 rounded-2xl border border-linen bg-cream/70 p-5">
            <div className="aspect-[2/3] w-16 shrink-0 animate-pulse rounded bg-linen sm:w-20" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-2/3 animate-pulse rounded bg-parchment" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-parchment" />
              <div className="h-4 w-full animate-pulse rounded bg-parchment" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-parchment" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
