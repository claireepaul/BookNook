/*
  components/books/ReviewPanel.js — the "write a review" area on a book page.

  It runs on the server and depends on who is visiting, so the book page
  wraps it in its own <Suspense> (the rest of the page stays pre-built):
    • logged out → a link to sign in, which brings them back to this book;
    • logged in  → the review form (ReviewForm.js), pre-filled with their
      own review if they've already written one.

  Privacy: we find "your" review by comparing user ids HERE, on the
  server. Only your rating and text are passed to the form in the browser.
*/
import Link from "next/link";
import ReviewForm from "@/components/books/ReviewForm";
import { getCurrentUser } from "@/lib/auth";
import { REVIEW_MAX_LENGTH, getBookReviews } from "@/lib/reviews";

export default async function ReviewPanel({ bookId }) {
  const user = await getCurrentUser();

  if (!user) {
    const loginUrl = `/login?${new URLSearchParams({ next: `/books/${bookId}` })}`;
    return (
      <div className="rounded-2xl border border-linen bg-cream/70 px-5 py-5">
        <p className="font-serif text-lg font-semibold text-brown-900">Want to share your thoughts?</p>
        <p className="mt-1 text-sm leading-relaxed text-brown-700">
          Sign in to rate this book and write a review.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href={loginUrl}
            className="rounded-full bg-olive-500 px-5 py-2 text-sm font-medium text-cream shadow-sm transition hover:bg-olive-700"
          >
            Sign in to write a review
          </Link>
          <Link href="/signup" className="text-sm font-medium text-olive-700 underline-offset-4 hover:underline">
            New here? Create an account
          </Link>
        </div>
      </div>
    );
  }

  let existing = null;
  try {
    const { reviews } = await getBookReviews(bookId);
    const mine = reviews.find((review) => review.userId === user.id);
    // Only what the form needs: no ids.
    if (mine) existing = { rating: mine.rating, body: mine.body };
  } catch {
    return (
      <p className="rounded-2xl border border-linen bg-cream/70 px-5 py-4 text-sm text-brown-700">
        Reviews can&apos;t be written right now. Please try again in a moment.
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-linen bg-white/70 px-5 py-5 shadow-[0_8px_24px_-12px_rgb(61_42_28/0.25)] sm:px-6">
      {!existing && (
        <p className="mb-4 font-serif text-lg font-semibold text-brown-900">Write a review</p>
      )}
      <ReviewForm bookId={bookId} existing={existing} maxLength={REVIEW_MAX_LENGTH} />
    </div>
  );
}

/** Placeholder while we check who's visiting. */
export function ReviewPanelSkeleton() {
  return <div className="h-32 animate-pulse rounded-2xl border border-linen bg-parchment/70" aria-hidden="true" />;
}
