/*
  components/BookCard.js — one book in a grid: cover, title, author, genre.

  It reuses BookCover (the real cover, or a drawn fallback), so books look
  the same here as on the homepage bookcase. It takes a `book` prop in
  the shape lib/books.js returns: { title, author, genre, coverUrl, ... }.

  Later stages can wrap it in a link to the book's own page.
*/
import BookCover from "@/components/BookCover";

export default function BookCard({ book }) {
  return (
    <article className="group flex h-full flex-col">
      <BookCover
        book={book}
        className="w-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[-1deg]"
      />

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="line-clamp-2 font-serif text-base leading-snug font-semibold text-brown-900">
          {book.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-brown-700">{book.author}</p>
        {book.genre && (
          <p className="mt-auto pt-2">
            <span className="sr-only">Genre: </span>
            <span className="inline-block rounded-full bg-sage-100 px-2.5 py-0.5 text-xs font-medium text-olive-700">
              {book.genre}
            </span>
          </p>
        )}
      </div>
    </article>
  );
}
