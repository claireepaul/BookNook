/*
  lib/reviews.js — reading a book's reviews, and the rules for writing one.

  Reviews are public: anyone, signed in or not, may read them (Supabase's
  Row Level Security allows that). So getBookReviews() uses the logged-out
  public connection and is CACHED per book, like the book details. When
  someone saves a review, the saveReview action (app/books/review-actions.js)
  calls updateTag("reviews-<id>"), so the new review appears right away.

  Privacy: each review row has the reviewer's internal user id. We only use
  it on the server (to find "your" review). It is never put on the page or
  sent to the browser: visitors only see a display name or @username.

  (Saving a review happens in app/books/review-actions.js.)
*/
import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { READING_TIME_ZONE } from "@/lib/dates";

// The same limits as the database rules on the reviews table.
export const RATING_MIN = 1;
export const RATING_MAX = 5;
export const REVIEW_MAX_LENGTH = 5000;

/** "4" → 4. Only the whole numbers 1 to 5; anything else → null. */
export function parseRating(value) {
  const text = String(value ?? "").trim();
  return /^[1-5]$/.test(text) ? Number(text) : null;
}

/** Tidy review text: one kind of line break, no spaces at the ends. */
export function cleanReviewText(value) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

/**
 * How long a review is, counted the way the database counts it.
 * (JavaScript's .length counts an emoji like 📚 as 2; Postgres counts 1.)
 */
export function reviewLength(text) {
  return [...text].length;
}

/** The name shown for a reviewer: display name, else @username. */
function reviewerName(profile) {
  const displayName = profile?.display_name?.trim();
  if (displayName) return displayName;
  if (profile?.username) return `@${profile.username}`;
  return "A BookNook reader";
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: READING_TIME_ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
});

/**
 * All reviews for one book, newest first, plus the average rating:
 *   { count, average, reviews: [{ id, userId, rating, body, date, edited, reviewer }] }
 * `userId` is for server-side matching only: never pass it to the browser.
 */
export async function getBookReviews(bookId) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`reviews-${bookId}`);

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id, user_id, rating, body, created_at, updated_at, profiles ( username, display_name )")
    .eq("book_id", bookId)
    .order("created_at", { ascending: false });

  // Not cached when it fails: the next visit tries again.
  if (error) {
    console.error("getBookReviews failed:", error);
    throw new Error(`Could not load reviews from Supabase: ${error.message}`);
  }

  const reviews = data.map((row) => {
    const created = new Date(row.created_at);
    const updated = new Date(row.updated_at);
    return {
      id: row.id,
      userId: row.user_id,
      rating: row.rating,
      body: row.body?.trim() || null,
      date: dateFormat.format(created),
      // Changed more than a minute after it was first posted.
      edited: updated - created > 60_000,
      reviewer: reviewerName(row.profiles),
    };
  });

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return {
    count: reviews.length,
    average: reviews.length > 0 ? total / reviews.length : null,
    reviews,
  };
}
