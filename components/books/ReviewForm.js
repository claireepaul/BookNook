/*
  components/books/ReviewForm.js — write or edit your review of a book.

  Shown to signed-in readers by ReviewPanel.js. It sends the stars and
  text to the saveReview Server Action (app/books/review-actions.js),
  which checks everything again on the server.

  `existing` is the reader's own review ({ rating, body }) or null. It
  holds no ids: those stay on the server. If there's a review, we first
  show it with an "Edit" button; editing opens the same form, pre-filled.

  The stars are real radio buttons (hidden behind star pictures), so they
  work with the keyboard and screen readers.
  "use client" is needed because the form reacts as you type and click.
*/
"use client";

import { useActionState, useState } from "react";
import { saveReview } from "@/app/books/review-actions";
import { FormMessage, SubmitButton } from "@/components/auth/FormParts";
import StarRating from "@/components/StarRating";
import { StarIcon } from "@/components/icons";

const STARS = [1, 2, 3, 4, 5];

export default function ReviewForm({ bookId, existing, maxLength }) {
  const [state, action, pending] = useActionState(saveReview, {});
  const [editing, setEditing] = useState(!existing);
  const [rating, setRating] = useState(existing ? String(existing.rating) : "");
  const [body, setBody] = useState(existing?.body ?? "");

  // The latest message ("Review posted ✓", an error…) is shown until the
  // reader opens the editor again, so an old message doesn't linger.
  const [showMessage, setShowMessage] = useState(true);

  // After each new result from the server: show its message, and close the
  // form if it saved (React's "adjust state while rendering" pattern).
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    setShowMessage(true);
    if (state.saved) setEditing(false);
  }
  const message = showMessage ? state.message : null;

  // Count characters the same way the database does (📚 = 1, not 2).
  const length = [...body].length;
  const tooLong = length > maxLength;

  if (existing && !editing) {
    return (
      <div className="space-y-4">
        <FormMessage tone={state.tone}>{message}</FormMessage>
        <div className="rounded-2xl border border-sage-300 bg-sage-100/60 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-olive-900">
              Your review
              <StarRating rating={existing.rating} />
            </p>
            <button
              type="button"
              onClick={() => {
                setShowMessage(false);
                setEditing(true);
              }}
              className="rounded-full border border-brown-300 bg-cream px-4 py-1.5 text-sm font-medium text-brown-900 transition hover:border-brown-500 hover:bg-parchment"
            >
              Edit your review
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-brown-700">
            {existing.body ?? "You left a star rating without a written review."}
          </p>
        </div>
      </div>
    );
  }

  function cancel() {
    setRating(String(existing.rating));
    setBody(existing.body ?? "");
    setEditing(false);
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage tone={state.tone}>{message}</FormMessage>

      <input type="hidden" name="bookId" value={bookId} />

      <fieldset aria-describedby={state.errors?.rating ? "rating-error" : undefined}>
        <legend className="mb-2 text-sm font-medium text-brown-900">Your rating</legend>
        <div className="flex gap-1">
          {STARS.map((star) => {
            const filled = Number(rating) >= star;
            return (
              <label key={star} className="cursor-pointer rounded-md p-0.5 text-[#c9963b] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-olive-500">
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === String(star)}
                  onChange={(event) => setRating(event.target.value)}
                  className="sr-only"
                />
                <StarIcon className="h-8 w-8 transition hover:scale-110" filled={filled} />
                <span className="sr-only">
                  {star} {star === 1 ? "star" : "stars"}
                </span>
              </label>
            );
          })}
        </div>
        {state.errors?.rating && (
          <p id="rating-error" className="mt-1.5 text-sm text-red-800" role="alert">
            {state.errors.rating}
          </p>
        )}
      </fieldset>

      <div>
        <label htmlFor="review-body" className="mb-1.5 block text-sm font-medium text-brown-900">
          Your review <span className="font-normal text-brown-500">(optional)</span>
        </label>
        <textarea
          id="review-body"
          name="body"
          rows={5}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="What did you love? What stayed with you?"
          aria-invalid={state.errors?.body || tooLong ? true : undefined}
          aria-describedby="review-body-count"
          className={`w-full rounded-xl border bg-cream/60 px-4 py-2.5 text-brown-900 placeholder:text-brown-300 transition focus:bg-white focus:ring-2 focus:outline-none ${
            state.errors?.body || tooLong
              ? "border-red-700/50 focus:border-red-700/60 focus:ring-red-700/15"
              : "border-linen focus:border-sage-500 focus:ring-sage-300/50"
          }`}
        />
        <p
          id="review-body-count"
          className={`mt-1 text-right text-xs ${tooLong ? "font-medium text-red-800" : "text-brown-500"}`}
        >
          {length.toLocaleString("en-US")} / {maxLength.toLocaleString("en-US")} characters
        </p>
        {state.errors?.body && (
          <p className="mt-1 text-sm text-red-800" role="alert">
            {state.errors.body}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-48">
          <SubmitButton pending={pending} pendingLabel="Saving…">
            {existing ? "Save changes" : "Post review"}
          </SubmitButton>
        </div>
        {existing && (
          <button
            type="button"
            onClick={cancel}
            disabled={pending}
            className="text-sm font-medium text-brown-700 underline-offset-4 hover:underline"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
