/*
  components/community/ReviewCard.js — one review on the Community page:
  the book (cover, title, author), who wrote it, stars, date and text.

  The whole card opens the book's Reviews section (/books/9#reviews). That
  works with one real link, the book title, whose invisible "after" layer
  stretches over the card. Keyboard users Tab to that link, and the card
  shows a focus ring. The "Read more" button sits above that layer.

  Only public information is shown: a display name or @username, never an
  internal user id.
*/
import Link from "next/link";
import BookCover from "@/components/BookCover";
import StarRating from "@/components/StarRating";
import ReviewText from "@/components/community/ReviewText";

export default function ReviewCard({ review }) {
  const { book } = review;
  const stars = `${review.rating} out of 5 ${review.rating === 1 ? "star" : "stars"}`;

  return (
    <article className="relative flex h-full gap-4 rounded-2xl border border-linen bg-cream/70 p-4 transition hover:-translate-y-0.5 hover:border-brown-300 hover:shadow-[0_8px_24px_-12px_rgb(61_42_28/0.25)] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-olive-500 sm:p-5">
      {/* The cover repeats the title, so screen readers skip it. */}
      <div className="w-16 shrink-0 sm:w-20" aria-hidden="true">
        <BookCover book={book} className="w-full" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-lg leading-snug font-semibold break-words text-brown-900">
          <Link
            href={`/books/${book.id}#reviews`}
            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
          >
            {book.title}
          </Link>
        </h3>
        <p className="text-sm text-brown-500">by {book.author}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="font-semibold break-words text-brown-900">{review.reviewer}</p>
          <span className="sr-only">rated it {stars}</span>
          <span aria-hidden="true">
            <StarRating rating={review.rating} />
          </span>
        </div>
        <p className="text-xs text-brown-500">
          {review.date}
          {review.edited && " · edited"}
        </p>

        {review.body ? (
          <ReviewText text={review.body} />
        ) : (
          <p className="mt-3 text-sm text-brown-500 italic">Rated without a written review.</p>
        )}
      </div>
    </article>
  );
}
