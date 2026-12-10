/*
  lib/shelves.js — the three bookshelf names, in one place.

  The database stores a short "key" for each shelf (user_books.status),
  and the website shows a friendly "label". Everything that deals with
  shelves (the buttons on a book page, the Server Action that saves them,
  and the My Bookshelf page) reads this list, so they always agree.

  This file has no database code, so it's safe to use in the browser too.
*/

export const SHELVES = [
  { key: "want_to_read", label: "Want to Read" },
  { key: "currently_reading", label: "Currently Reading" },
  { key: "read", label: "Read" },
];

/** True only for the three real shelf keys (the database allows only these). */
export function isShelf(value) {
  return SHELVES.some((shelf) => shelf.key === value);
}

/** "currently_reading" → "Currently Reading" */
export function shelfLabel(key) {
  return SHELVES.find((shelf) => shelf.key === key)?.label ?? key;
}
