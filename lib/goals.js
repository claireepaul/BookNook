/*
  lib/goals.js — reading a logged-in user's yearly reading goal and the
  books that count toward it.

  How progress is counted: a book counts toward a year's goal when it's on
  the user's Read shelf (user_books.status = 'read') AND its finish date
  (finished_at) is in that year. Books on Want to Read or Currently
  Reading never count. There's no "books read" number stored anywhere,
  so progress can never disagree with the user's real shelves.

  Like lib/bookshelf.js, these use the LOGGED-IN Supabase connection, so
  Row Level Security only ever returns the user's OWN goal and books. We
  also filter by the user's id ourselves, as a second safety net.
  (Saving a goal happens in app/goals/actions.js.)
*/
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { coverUrlFor } from "@/lib/books";
import { currentReadingYear } from "@/lib/dates";

// The same limits as the database rules on reading_goals.
export const GOAL_MIN = 1;
export const GOAL_MAX = 1000;
export const YEAR_MIN = 2000;
export const YEAR_MAX = 2100;

/** "2026" → 2026. Anything else, or outside 2000–2100, → null. */
export function parseGoalYear(value) {
  const text = String(value ?? "").trim();
  if (!/^[0-9]{4}$/.test(text)) return null;
  const year = Number(text);
  return year >= YEAR_MIN && year <= YEAR_MAX ? year : null;
}

/** "24" → 24. Only whole numbers from 1 to 1000; anything else → null. */
export function parseGoalTarget(value) {
  const text = String(value ?? "").trim();
  if (!/^[1-9][0-9]{0,3}$/.test(text)) return null;
  const target = Number(text);
  return target <= GOAL_MAX ? target : null;
}

/**
 * Can a goal for `year` still be created or changed? Only this year and
 * future years: past years are history, so they're read-only. (Checked
 * by the save action on the server AND used by the page to hide the form.)
 */
export function canEditGoalYear(year) {
  return year >= currentReadingYear();
}

/** This user's goal for `year`: { year, targetBooks }, or null if none. */
export async function getGoal(userId, year) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reading_goals")
    .select("year, target_books")
    .eq("user_id", userId)
    .eq("year", year)
    .maybeSingle();

  // A real problem (e.g. Supabase can't be reached): app/goals/error.js
  if (error) {
    console.error("getGoal failed:", error);
    throw new Error(`Could not load your reading goal from Supabase: ${error.message}`);
  }
  return data ? { year: data.year, targetBooks: data.target_books } : null;
}

/**
 * The books this user finished in `year` (on Read, with a finish date in
 * that year), most recently finished first. Same shape as the catalog,
 * so BookGrid can show them.
 */
export async function getBooksFinishedIn(userId, year) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_books")
    .select("finished_at, books ( id, title, author, isbn, genre, color, cover_url )")
    .eq("user_id", userId)
    .eq("status", "read")
    .gte("finished_at", `${year}-01-01`)
    .lte("finished_at", `${year}-12-31`)
    .order("finished_at", { ascending: false });

  if (error) {
    console.error("getBooksFinishedIn failed:", error);
    throw new Error(`Could not load your finished books from Supabase: ${error.message}`);
  }

  return data
    .filter((row) => row.books)
    .map(({ books: book }) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      genre: book.genre,
      color: book.color,
      coverUrl: book.cover_url || coverUrlFor(book.isbn),
    }));
}
