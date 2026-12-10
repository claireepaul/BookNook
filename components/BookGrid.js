/*
  components/BookGrid.js — a responsive grid of BookCards.

  2 books per row on phones, then 3, 4 and 6 as the screen gets wider.
  Used by the Discover page now; search results can reuse it later.

  BookGridSkeleton is the gentle placeholder shown while books load.
*/
import BookCard from "@/components/BookCard";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-6";

export default function BookGrid({ books }) {
  return (
    <ul className={GRID}>
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} />
        </li>
      ))}
    </ul>
  );
}

export function BookGridSkeleton({ count = 12 }) {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading books…</span>
      <ul className={GRID} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <div className="aspect-[2/3] w-full animate-pulse rounded-[2px_4px_4px_2px] bg-linen" />
            <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-parchment" />
            <div className="mt-2 h-3 w-3/5 animate-pulse rounded bg-parchment" />
            <div className="mt-3 h-5 w-16 animate-pulse rounded-full bg-sage-100" />
          </li>
        ))}
      </ul>
    </div>
  );
}
