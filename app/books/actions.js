/*
  app/books/actions.js — the Server Action behind the shelf buttons on a
  book page ("Want to Read", "Currently Reading", "Read").

  "use server" means this always runs on the server, even though the
  buttons call it directly from the browser. That matters, because:
    • we re-check WHO is logged in right here, instead of trusting the
      browser;
    • the logged-in Supabase connection means Row Level Security only
      lets this user add or change their OWN shelf rows.

  One book can only be on ONE of your shelves. The database guarantees
  that with a rule (unique user_id + book_id), so this action:
    • adds a new row if the book isn't on a shelf yet,
    • MOVES the book by changing that same row's shelf (status) if it is,
    • does nothing if it's already on the shelf you picked.
  Moving never creates a second row.

  Finish dates (used by Reading Goals, app/goals): whenever this action
  puts a book ON the Read shelf, it sets finished_at to today's date
  (Los Angeles time, see lib/dates.js). Whenever it moves a book OFF Read,
  it clears finished_at, so the book stops counting toward a goal.
  Picking Read for a book that's already on Read changes nothing, so it
  keeps its original finish date.

  It returns a small "state" object the buttons use to show a message:
  { tone: "info" | "error", message: "..." }.
*/
"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseBookId } from "@/lib/books";
import { isShelf, shelfLabel } from "@/lib/shelves";
import { todayInReadingTimeZone } from "@/lib/dates";

const GENERIC_ERROR = "Something went wrong while saving. Please try again.";

export async function setShelf(previousState, formData) {
  // 1. Check what the browser sent: a real book id and one of the 3 shelves.
  const bookId = parseBookId(String(formData.get("bookId") ?? ""));
  const shelf = formData.get("shelf");
  if (!bookId || !isShelf(shelf)) {
    return { tone: "error", message: "That shelf choice didn't look right. Please try again." };
  }

  // 2. Who is logged in? (Checked on the server, every time.)
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    // Their login expired: sign in, then come straight back to this book.
    redirect(`/login?next=${encodeURIComponent(`/books/${bookId}`)}`);
  }

  // 3. Is this book already on one of their shelves?
  const { data: existing, error: readError } = await supabase
    .from("user_books")
    .select("id, status")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .maybeSingle();

  if (readError) {
    console.error("setShelf: reading the shelf failed:", readError.code, readError.message);
    return { tone: "error", message: GENERIC_ERROR };
  }

  // 3a. Already on the shelf they picked: nothing to change.
  if (existing?.status === shelf) {
    return { tone: "info", message: `This book is already on your ${shelfLabel(shelf)} shelf.` };
  }

  let message;
  if (existing) {
    // 3b. On a different shelf: MOVE it by updating the same row.
    const moved = await moveBook(supabase, userId, bookId, shelf);
    if (!moved) return { tone: "error", message: GENERIC_ERROR };
    message = `Moved to your ${shelfLabel(shelf)} shelf ✓`;
  } else {
    // 3c. Not on any shelf yet: ADD it. user_id is checked by Row Level
    //     Security, which only allows the logged-in user's own id.
    const { error: insertError } = await supabase
      .from("user_books")
      .insert({ user_id: userId, book_id: bookId, ...shelfChanges(shelf) });

    if (insertError?.code === "23505") {
      // "Duplicate": another click added it a split second ago. Move that
      // row instead, so there's still only one.
      const moved = await moveBook(supabase, userId, bookId, shelf);
      if (!moved) return { tone: "error", message: GENERIC_ERROR };
    } else if (insertError?.code === "23503") {
      // "Foreign key": there's no book with this id in the catalog.
      return { tone: "error", message: "We couldn't find that book in our catalog." };
    } else if (insertError) {
      console.error("setShelf: adding failed:", insertError.code, insertError.message);
      return { tone: "error", message: GENERIC_ERROR };
    }
    message = `Added to your ${shelfLabel(shelf)} shelf ✓`;
  }

  // 4. Show the change: re-render this book page, and make sure
  //    My Bookshelf isn't showing an older copy.
  revalidatePath("/bookshelf");
  revalidatePath("/goals");
  refresh();
  return { tone: "info", message };
}

// The columns to save when a book goes onto `shelf`:
//   Read            → finished_at = today (it now counts toward that year's goal)
//   any other shelf → finished_at = null  (it no longer counts)
function shelfChanges(shelf) {
  return {
    status: shelf,
    finished_at: shelf === "read" ? todayInReadingTimeZone() : null,
  };
}

// Change the shelf (and finish date) on the user's existing row for this
// book. Returns true if exactly that row was updated.
async function moveBook(supabase, userId, bookId, shelf) {
  const { data, error } = await supabase
    .from("user_books")
    .update(shelfChanges(shelf))
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .select("id");

  if (error || data.length !== 1) {
    console.error("setShelf: moving failed:", error?.code, error?.message, data?.length);
    return false;
  }
  return true;
}
