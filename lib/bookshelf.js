/*
  lib/bookshelf.js — reading a logged-in user's own bookshelf.

  Each row of the user_books table means "this user has this book on this
  shelf". These functions use the LOGGED-IN Supabase connection
  (lib/supabase/server.js), so Supabase's Row Level Security rules only
  ever return the visitor's OWN rows: nobody can read someone else's
  shelves, even if our code had a mistake. We also filter by the user's id
  ourselves, as a second safety net.

  Nothing here is cached: shelves are personal and change often.
  (Saving to a shelf happens in app/books/actions.js.)
*/
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { coverUrlFor } from "@/lib/books";
import { SHELVES } from "@/lib/shelves";

/**
 * Which shelf one book is on for this user: "want_to_read",
 * "currently_reading", "read", or null if it's on none.
 */
export async function getShelfForBook(userId, bookId) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_books")
    .select("status")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .maybeSingle();

  if (error) {
    // Not fatal: the buttons still work, and saving re-checks everything.
    console.error("getShelfForBook failed:", error.message);
    return null;
  }
  return data?.status ?? null;
}

/**
 * All of this user's books, grouped by shelf, most recently changed first:
 *   [{ key: "want_to_read", label: "Want to Read", books: [...] }, ...]
 * Books have the same shape as the catalog, so BookGrid can show them.
 */
export async function getMyShelves(userId) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_books")
    .select("status, updated_at, books ( id, title, author, isbn, genre, color, cover_url )")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  // A real problem (e.g. Supabase can't be reached): app/bookshelf/error.js
  if (error) {
    console.error("getMyShelves failed:", error);
    throw new Error(`Could not load your bookshelf from Supabase: ${error.message}`);
  }

  return SHELVES.map((shelf) => ({
    ...shelf,
    books: data
      .filter((row) => row.status === shelf.key && row.books)
      .map(({ books: book }) => ({
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        genre: book.genre,
        color: book.color,
        coverUrl: book.cover_url || coverUrlFor(book.isbn),
      })),
  }));
}
