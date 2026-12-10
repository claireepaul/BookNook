/*
  app/goals/actions.js — the Server Action behind the reading-goal form.

  "use server" means this always runs on the server. Like the shelf
  action (app/books/actions.js), it re-checks WHO is logged in here
  instead of trusting the browser, and the logged-in Supabase connection
  means Row Level Security only lets this user create or change their OWN
  goals.

  Past years are read-only: goals can only be created or changed for this
  year (Los Angeles time) and future years. That's checked HERE, on the
  server, so a request sent directly (not from the page) can't change a
  past year either.

  Each user can have only ONE goal per year (a database rule: unique
  user_id + year). So this action:
    • creates the goal if there isn't one for that year yet,
    • UPDATES that same row if there is (never a second goal),
    • does nothing if the number didn't change.

  It returns a "state" object the form uses to show messages:
  { tone, message } for the whole form, errors.target for the number box,
  and values.target so what they typed stays in the box.
*/
"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  GOAL_MAX,
  GOAL_MIN,
  canEditGoalYear,
  parseGoalTarget,
  parseGoalYear,
} from "@/lib/goals";

const GENERIC_ERROR = "Something went wrong while saving your goal. Please try again.";

export async function saveGoal(previousState, formData) {
  // 1. Check what the browser sent.
  const rawTarget = String(formData.get("target") ?? "").slice(0, 20);
  const values = { target: rawTarget };
  const year = parseGoalYear(formData.get("year"));
  const target = parseGoalTarget(rawTarget);

  if (!year) {
    return { tone: "error", message: "That year didn't look right. Please reload the page and try again.", values };
  }
  if (!canEditGoalYear(year)) {
    // Past years are history: nothing is read or written for them.
    return { tone: "error", message: `Goals for past years (like ${year}) can't be created or changed.`, values };
  }
  if (!target) {
    return {
      errors: { target: `Please enter a whole number from ${GOAL_MIN} to ${GOAL_MAX}.` },
      values,
    };
  }

  // 2. Who is logged in? (Checked on the server, every time.)
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    // Their login expired: sign in, then come back to this year's goal.
    redirect(`/login?next=${encodeURIComponent(`/goals?year=${year}`)}`);
  }

  // 3. Do they already have a goal for this year?
  const { data: existing, error: readError } = await supabase
    .from("reading_goals")
    .select("id, target_books")
    .eq("user_id", userId)
    .eq("year", year)
    .maybeSingle();

  if (readError) {
    console.error("saveGoal: reading the goal failed:", readError.code, readError.message);
    return { tone: "error", message: GENERIC_ERROR, values };
  }

  const books = `${target} ${target === 1 ? "book" : "books"}`;

  // 3a. Same number as before: nothing to change.
  if (existing?.target_books === target) {
    return { tone: "info", message: `Your ${year} goal is already ${books}.`, values };
  }

  let message;
  if (existing) {
    // 3b. Already have a goal: UPDATE that same row.
    const updated = await updateGoal(supabase, userId, year, target);
    if (!updated) return { tone: "error", message: GENERIC_ERROR, values };
    message = `Goal updated to ${books} for ${year} ✓`;
  } else {
    // 3c. No goal yet: CREATE it.
    const { error: insertError } = await supabase
      .from("reading_goals")
      .insert({ user_id: userId, year, target_books: target });

    if (insertError?.code === "23505") {
      // "Duplicate": another save created it a split second ago.
      // Update that one instead, so there's still only one goal.
      const updated = await updateGoal(supabase, userId, year, target);
      if (!updated) return { tone: "error", message: GENERIC_ERROR, values };
    } else if (insertError) {
      console.error("saveGoal: creating failed:", insertError.code, insertError.message);
      return { tone: "error", message: GENERIC_ERROR, values };
    }
    message = `Goal set: ${books} in ${year} ✓`;
  }

  // 4. Show the new goal on the page.
  revalidatePath("/goals");
  refresh();
  return { tone: "info", message, values };
}

// Change the target on the user's existing goal for `year`.
// Returns true if exactly that row was updated.
async function updateGoal(supabase, userId, year, target) {
  const { data, error } = await supabase
    .from("reading_goals")
    .update({ target_books: target })
    .eq("user_id", userId)
    .eq("year", year)
    .select("id");

  if (error || data.length !== 1) {
    console.error("saveGoal: updating failed:", error?.code, error?.message, data?.length);
    return false;
  }
  return true;
}
