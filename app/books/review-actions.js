/*
  app/books/review-actions.js — the Server Action behind the review form
  on a book page.

  "use server" means this always runs on the server. Like the shelf and
  goal actions, it re-checks WHO is logged in here instead of trusting the
  browser, and it only ever uses the logged-in user's own id (from their
  session, never from the form). Row Level Security also only lets users
  create or change their OWN reviews.

  Each user can have only ONE review per book (a database rule: unique
  user_id + book_id). So this action:
    • creates the review if they haven't reviewed this book yet,
    • UPDATES that same review if they have (never a second one),
    • does nothing if nothing changed.

  It returns a "state" object for the form: { tone, message } for the
  whole form, errors.rating / errors.body for the fields, values so what
  they typed stays put, and saved: true after a successful save.
*/
"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseBookId } from "@/lib/books";
import { REVIEW_MAX_LENGTH, cleanReviewText, parseRating, reviewLength } from "@/lib/reviews";

const GENERIC_ERROR = "Something went wrong while saving your review. Please try again.";

export async function saveReview(previousState, formData) {
  // 1. Check what the browser sent.
  const bookId = parseBookId(String(formData.get("bookId") ?? ""));
  const rawRating = String(formData.get("rating") ?? "");
  const rawBody = String(formData.get("body") ?? "");
  // Sent back so the form keeps what they typed (capped, just in case).
  const values = { rating: rawRating.slice(0, 5), body: rawBody.slice(0, REVIEW_MAX_LENGTH + 1000) };

  if (!bookId) {
    return { tone: "error", message: "That book didn't look right. Please reload the page and try again.", values };
  }

  const rating = parseRating(rawRating);
  const body = cleanReviewText(rawBody);
  const length = reviewLength(body);

  const errors = {};
  if (!rating) errors.rating = "Please choose a rating from 1 to 5 stars.";
  if (length > REVIEW_MAX_LENGTH) {
    errors.body = `Your review is ${length.toLocaleString("en-US")} characters. Please keep it to ${REVIEW_MAX_LENGTH.toLocaleString("en-US")} or fewer.`;
  }
  if (Object.keys(errors).length > 0) return { errors, values };

  // The written part is optional: an empty box saves a star rating only.
  const review = { rating, body: body || null };

  // 2. Who is logged in? (Checked on the server, every time.)
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    // Their login expired: sign in, then come straight back to this book.
    redirect(`/login?next=${encodeURIComponent(`/books/${bookId}`)}`);
  }

  // 3. Have they already reviewed this book?
  const { data: existing, error: readError } = await supabase
    .from("reviews")
    .select("id, rating, body")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .maybeSingle();

  if (readError) {
    console.error("saveReview: reading the review failed:", readError.code, readError.message);
    return { tone: "error", message: GENERIC_ERROR, values };
  }

  // 3a. Nothing changed: no need to save.
  if (existing && existing.rating === review.rating && (existing.body ?? null) === review.body) {
    return { tone: "info", message: "Your review is already up to date.", values, saved: true };
  }

  let message;
  if (existing) {
    // 3b. Already reviewed: UPDATE that same review.
    const updated = await updateReview(supabase, userId, bookId, review);
    if (!updated) return { tone: "error", message: GENERIC_ERROR, values };
    message = "Review updated ✓";
  } else {
    // 3c. First review of this book: CREATE it.
    const { error: insertError } = await supabase
      .from("reviews")
      .insert({ user_id: userId, book_id: bookId, ...review });

    if (insertError?.code === "23505") {
      // "Duplicate": another submit created it a split second ago.
      // Update that one instead, so there's still only one review.
      const updated = await updateReview(supabase, userId, bookId, review);
      if (!updated) return { tone: "error", message: GENERIC_ERROR, values };
    } else if (insertError?.code === "23503") {
      // "Foreign key": there's no book with this id in the catalog.
      return { tone: "error", message: "We couldn't find that book in our catalog.", values };
    } else if (insertError) {
      console.error("saveReview: creating failed:", insertError.code, insertError.message);
      return { tone: "error", message: GENERIC_ERROR, values };
    }
    message = "Review posted ✓";
  }

  // 4. Refresh this book's cached reviews and the Community page's list,
  //    so everyone sees the change. (updateTag also re-renders this page.)
  updateTag(`reviews-${bookId}`);
  updateTag("recent-reviews");
  return { tone: "info", message, values, saved: true };
}

// Change the rating and text on the user's existing review of this book.
// Returns true if exactly that review was updated.
async function updateReview(supabase, userId, bookId, review) {
  const { data, error } = await supabase
    .from("reviews")
    .update(review)
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .select("id");

  if (error || data.length !== 1) {
    console.error("saveReview: updating failed:", error?.code, error?.message, data?.length);
    return false;
  }
  return true;
}
