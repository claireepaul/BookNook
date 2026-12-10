/*
  lib/books.js — the ONE place that knows where BookNook's data comes from.

  Where each function gets its data right now:
    getHomeShelves()        → Supabase (collections, collection_books, books)
    getCatalog()            → Supabase (books), for the Discover page
    getBook(id)             → Supabase (books), for one book's page
    getCurrentlyReading()   → sample data (needs logged-in users: later stage)
    getReadingGoal()        → sample data (needs logged-in users: later stage)
    getRecentReviews()      → sample data (reviews table is empty for now)

  As each one moves to Supabase, only the inside of the function changes.
  The function names and the shape of what they return stay the same,
  so pages and components don't need to change.

  Why are these functions `async`? Database calls take time, so Supabase
  queries will be async. Making them async now means pages already use
  `await getHomeShelves()`, and nothing breaks when the real database arrives.
*/
import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import {
  books,
  currentlyReading,
  readingGoal,
  reviews,
} from "@/data/sampleBooks";

// Builds the Open Library cover URL for a book.
// `default=false` makes Open Library return an error (instead of a blank image)
// when it has no cover, so our BookCover component can show its fallback design.
// Returns null when there's no ISBN, which also triggers the fallback cover.
// (Also used by lib/bookshelf.js, so shelved books get the same covers.)
export function coverUrlFor(isbn) {
  if (!isbn) return null;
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

/**
 * The shelves shown in the homepage bookcase, each with its full book objects.
 * Reads from Supabase: collections → collection_books → books.
 */
export async function getHomeShelves() {
  // "use cache" saves the result so the homepage stays fast and pre-built
  // instead of asking Supabase on every visit.
  // cacheLife("minutes") refreshes it in the background about once a minute,
  // so a change made in the Supabase dashboard shows up shortly after.
  // cacheTag lets a future admin feature refresh it immediately.
  "use cache";
  cacheLife("minutes");
  cacheTag("home-shelves");

  const supabase = createPublicSupabaseClient();

  // One query fetches the shelves AND their books. Supabase follows the
  // links between tables (collection_books.collection_id and .book_id),
  // which is why we can ask for nested data here.
  const { data, error } = await supabase
    .from("collections")
    .select(
      `slug, name, sort_order,
       collection_books (
         position,
         books ( id, title, author, isbn, genre, color, cover_url )
       )`
    )
    .order("sort_order", { ascending: true }) // shelves: top to bottom
    .order("position", { referencedTable: "collection_books", ascending: true }); // books: left to right

  // Fail loudly rather than quietly showing an empty bookcase.
  if (error) {
    console.error("getHomeShelves failed:", error);
    throw new Error(`Could not load homepage shelves from Supabase: ${error.message}`);
  }

  // Convert database rows into the shape the Bookshelf component expects
  // (the same shape the sample data had).
  return data.map((collection) => ({
    id: collection.slug,
    name: collection.name,
    books: collection.collection_books
      .filter((placement) => placement.books) // skip anything without a book
      .map(({ books: book }) => ({
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        genre: book.genre,
        color: book.color,
        // Use a custom cover if one was set in the dashboard, else Open Library.
        coverUrl: book.cover_url || coverUrlFor(book.isbn),
      })),
  }));
}

/**
 * Every book in the catalog, for the Discover page, sorted by title.
 * Reads from Supabase: books. Each book has the same shape the homepage
 * bookcase uses ({ id, title, author, isbn, genre, color, coverUrl }),
 * so BookCover works with both.
 */
export async function getCatalog() {
  // Cached like the homepage shelves: the catalog is the same for every
  // visitor and only changes when you edit it in the Supabase dashboard.
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const supabase = createPublicSupabaseClient();

  const { data, error } = await supabase
    .from("books")
    .select("id, title, author, isbn, genre, color, cover_url")
    .order("title", { ascending: true });

  // Fail loudly: app/discover/error.js then shows a friendly message.
  if (error) {
    console.error("getCatalog failed:", error);
    throw new Error(`Could not load the book catalog from Supabase: ${error.message}`);
  }

  return data.map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    genre: book.genre,
    color: book.color,
    // Use a custom cover if one was set in the dashboard, else Open Library.
    coverUrl: book.cover_url || coverUrlFor(book.isbn),
  }));
}

/**
 * The genres that actually appear in a list of books, A to Z, each with
 * how many books it has: [{ name: "Classic", count: 6 }, ...].
 * Books without a genre are skipped.
 */
export function listGenres(books) {
  const counts = new Map();
  for (const book of books) {
    if (book.genre) counts.set(book.genre, (counts.get(book.genre) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Turn the id from an address like /books/9 into a number, or null if it
 * can't be a real book id. Book ids are whole numbers 1, 2, 3 … so things
 * like "abc", "0", "-1", "1.5" or "007" are rejected right away, without
 * asking the database (which would answer a non-number with an error).
 * Up to 15 digits, so the number stays exact in JavaScript.
 */
export function parseBookId(value) {
  if (typeof value !== "string" || !/^[1-9][0-9]{0,14}$/.test(value)) return null;
  return Number(value);
}

/**
 * One book with all its details, for its own page, or null if no book
 * has that id. Fields that were never filled in come back as null.
 */
export async function getBook(id) {
  // Cached per book, like the catalog: everyone sees the same book page.
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `book-${id}`);

  const supabase = createPublicSupabaseClient();

  const { data: book, error } = await supabase
    .from("books")
    .select("id, title, author, isbn, genre, description, page_count, published_year, color, cover_url")
    .eq("id", id)
    .maybeSingle(); // no row → null instead of an error

  // A real problem (e.g. Supabase can't be reached): app/books/[id]/error.js
  if (error) {
    console.error("getBook failed:", error);
    throw new Error(`Could not load book ${id} from Supabase: ${error.message}`);
  }

  if (!book) return null;

  return {
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    genre: book.genre,
    description: book.description?.trim() || null, // treat blank text as missing
    pageCount: book.page_count,
    publishedYear: book.published_year,
    color: book.color,
    // Use a custom cover if one was set in the dashboard, else Open Library.
    coverUrl: book.cover_url || coverUrlFor(book.isbn),
  };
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
