/*
  lib/search.js — searching the catalog and building Discover addresses.

  How search works:
    The Discover page already has the whole (cached) catalog, so we search
    it right here on the server instead of sending the search to the
    database. Typed characters like % _ , ( ) ' or \ are compared as plain
    letters, so they can never act as database instructions. For a few
    thousand books this is instant; a much bigger catalog would move the
    search into Supabase later.

  A book matches when its title OR author contains what was typed:
    • any case:        "AUSTEN" finds "Jane Austen"
    • partial words:   "gats" finds "The Great Gatsby"
    • accents ignored: "bronte" finds "Charlotte Brontë"
*/

// Longest search we accept (the search box also stops at this length).
export const SEARCH_MAX_LENGTH = 100;

/**
 * Read the ?q= value from the address: a single piece of text, trimmed
 * and shortened. Returns "" when there's no search.
 */
export function cleanSearchQuery(value) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, SEARCH_MAX_LENGTH);
}

// "Brontë  " → "bronte": lowercase, accents removed, spaces tidied.
function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // remove accent marks split off by NFD
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** The books whose title or author contains the search text. */
export function searchBooks(books, query) {
  const wanted = normalize(query);
  if (!wanted) return books;
  return books.filter(
    (book) => normalize(book.title).includes(wanted) || normalize(book.author).includes(wanted)
  );
}

/**
 * Build a Discover address that keeps the search and genre together,
 * e.g. discoverUrl({ q: "austen", genre: "Classic" })
 *        → "/discover?q=austen&genre=Classic"
 * Empty values are left out, so discoverUrl({}) → "/discover".
 */
export function discoverUrl({ q, genre } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (genre) params.set("genre", genre);
  const query = params.toString();
  return query ? `/discover?${query}` : "/discover";
}
