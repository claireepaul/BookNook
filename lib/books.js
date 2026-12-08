/*
  lib/books.js — the ONE place that knows where BookNook's data comes from.

  Right now every function reads from data/sampleBooks.js.
  Later, we'll replace the inside of each function with a Supabase query.
  The function names and the shape of what they return will stay the same,
  so pages and components won't need to change.

  Why are these functions `async`? Database calls take time, so Supabase
  queries will be async. Making them async now means pages already use
  `await getHomeShelves()`, and nothing breaks when the real database arrives.
*/
import {
  books,
  shelves,
  currentlyReading,
  readingGoal,
  reviews,
} from "@/data/sampleBooks";

// Builds the Open Library cover URL for a book.
// `default=false` makes Open Library return an error (instead of a blank image)
// when it has no cover, so our BookCover component can show its fallback design.
function coverUrlFor(isbn) {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;
}

// Adds computed fields (like coverUrl) to a raw book record.
function withCover(book) {
  return { ...book, coverUrl: coverUrlFor(book.isbn) };
}

function findBook(id) {
  const book = books.find((b) => b.id === id);
  return book ? withCover(book) : null;
}

/** The shelves shown in the homepage bookcase, each with its full book objects. */
export async function getHomeShelves() {
  return shelves.map((shelf) => ({
    id: shelf.id,
    name: shelf.name,
    books: shelf.bookIds.map(findBook).filter(Boolean),
  }));
}

/** The book the user is reading now, with their progress. */
export async function getCurrentlyReading() {
  return {
    ...currentlyReading,
    book: findBook(currentlyReading.bookId),
  };
}

/** The user's reading goal for the year. */
export async function getReadingGoal() {
  return readingGoal;
}

/** The most recent community reviews, each with its book attached. */
export async function getRecentReviews(limit = 3) {
  return reviews.slice(0, limit).map((review) => ({
    ...review,
    book: findBook(review.bookId),
  }));
}
