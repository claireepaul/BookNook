/*
  lib/dates.js — "today" and "this year" for BookNook.

  A computer's clock doesn't know which day it is for our readers: the
  server could be in a different time zone, and a book finished late on
  December 31st could be stamped with the next year. So BookNook works
  out dates in ONE fixed time zone, Los Angeles (Pacific time).

  Used when a book is moved to the Read shelf (its finish date) and by
  Reading Goals (which year is "this year").
*/

export const READING_TIME_ZONE = "America/Los_Angeles";

/** Today's date in Los Angeles, as "YYYY-MM-DD" (the format Supabase dates use). */
export function todayInReadingTimeZone() {
  // The "en-CA" (Canadian English) format happens to be YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: READING_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** The current year in Los Angeles, e.g. 2026. */
export function currentReadingYear() {
  return Number(todayInReadingTimeZone().slice(0, 4));
}
