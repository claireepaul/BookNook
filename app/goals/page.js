/*
  app/goals/page.js — Reading Goals (/goals), members only.

  Shows the logged-in reader's goal for one year, how close they are, and
  the books that count toward it. Readers can create or update the goal
  here (components/goals/GoalForm.js).

  • Which year? This year by default (Los Angeles time, lib/dates.js), or
    another one from the ← / → links (/goals?year=2025). Anything invalid
    in the address falls back to this year.
  • Past years are read-only: readers can look back at an old goal and
    their books, but the form is hidden (app/goals/actions.js also
    refuses past years on the server).
  • What counts? Books on the Read shelf with a finish date in that year.
    The finish date is set when a book is moved to Read
    (app/books/actions.js), so moving it off Read stops it counting.

  How it stays private:
    1. requireUser() checks on the server that someone is signed in;
       logged-out visitors are sent to /login and come back here after.
    2. lib/goals.js uses the logged-in Supabase connection, so Row Level
       Security only returns this reader's own goal and books.

  The heading is the same for everyone, so it shows instantly; everything
  personal loads inside <Suspense>.
*/
import { Suspense } from "react";
import Link from "next/link";
import BookGrid, { BookGridSkeleton } from "@/components/BookGrid";
import GoalForm from "@/components/goals/GoalForm";
import GoalProgress from "@/components/goals/GoalProgress";
import { ArrowRightIcon, TargetIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth";
import { currentReadingYear } from "@/lib/dates";
import {
  GOAL_MAX,
  GOAL_MIN,
  YEAR_MAX,
  YEAR_MIN,
  canEditGoalYear,
  getBooksFinishedIn,
  getGoal,
  parseGoalYear,
} from "@/lib/goals";

export const metadata = { title: "Reading Goals" };

export default function GoalsPage({ searchParams }) {
  return (
    <section className="relative overflow-hidden">
      {/* Soft decorative color blobs, like Discover and My Bookshelf */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-sage-300/40 blur-3xl" />
        <div className="absolute top-60 -left-32 h-96 w-96 rounded-full bg-brown-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        <header className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-1.5 text-xs font-semibold tracking-wider text-olive-700 uppercase">
            <TargetIcon className="h-4 w-4" />
            Your nook
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight font-semibold text-brown-900 sm:text-5xl">
            Reading Goals
          </h1>
        </header>

        <Suspense fallback={<GoalsLoading />}>
          <GoalsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function GoalsContent({ searchParams }) {
  const params = await searchParams;
  const askedYear = parseGoalYear(params.year);
  const user = await requireUser(askedYear ? `/goals?year=${askedYear}` : "/goals");

  const thisYear = currentReadingYear();
  const year = askedYear ?? thisYear;
  const [goal, finishedBooks] = await Promise.all([
    getGoal(user.id, year),
    getBooksFinishedIn(user.id, year),
  ]);
  const booksRead = finishedBooks.length;
  // This year and later can be set or changed; past years are history.
  const editable = canEditGoalYear(year);

  return (
    <>
      <YearNav year={year} thisYear={thisYear} />

      {goal ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="rounded-3xl border border-linen bg-white/70 p-6 shadow-[0_8px_24px_-12px_rgb(61_42_28/0.25)] sm:p-8">
            <GoalProgress
              year={year}
              targetBooks={goal.targetBooks}
              booksRead={booksRead}
              past={!editable}
            />
          </div>
          {editable ? (
            <div className="rounded-3xl border border-linen bg-cream/70 p-6 sm:p-8">
              <h2 className="font-serif text-xl font-semibold text-brown-900">Change your goal</h2>
              <p className="mt-1 mb-5 text-sm text-brown-700">Aim higher, or give yourself a break.</p>
              <GoalForm key={year} year={year} current={goal.targetBooks} min={GOAL_MIN} max={GOAL_MAX} />
            </div>
          ) : (
            <PastYearNote year={year} />
          )}
        </div>
      ) : !editable ? (
        <div className="mx-auto mt-8 max-w-md rounded-3xl border border-linen bg-cream/70 px-6 py-10 text-center sm:px-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sage-100 text-olive-700">
            <TargetIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-brown-900">
            No goal was set for {year}
          </h2>
          <p className="mt-2 leading-relaxed text-brown-700">
            {year} is in the past, so its goal can&apos;t be created or changed. You can still look
            back at the books you finished that year below.
          </p>
        </div>
      ) : (
        <div className="mx-auto mt-8 max-w-md rounded-3xl border border-linen bg-cream/70 px-6 py-10 sm:px-8">
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sage-100 text-olive-700">
              <TargetIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-brown-900">
              Set your {year} reading goal
            </h2>
            <p className="mt-2 leading-relaxed text-brown-700">
              How many books would you like to read in {year}? Books you move to your Read shelf
              count toward it automatically.
            </p>
            {booksRead > 0 && (
              <p className="mt-3 text-sm font-medium text-olive-700">
                You&apos;ve already finished {booksRead} {booksRead === 1 ? "book" : "books"} in {year}.
              </p>
            )}
          </div>
          <div className="mt-6">
            <GoalForm key={year} year={year} min={GOAL_MIN} max={GOAL_MAX} />
          </div>
        </div>
      )}

      <section className="mt-14" aria-labelledby="finished-heading">
        <h2
          id="finished-heading"
          className="flex items-baseline gap-3 border-b border-linen pb-3 font-serif text-2xl font-semibold text-brown-900 sm:text-3xl"
        >
          Books you finished in {year}
          <span className="rounded-full bg-sage-100 px-2.5 py-0.5 font-sans text-sm font-medium text-olive-700">
            {booksRead}
            <span className="sr-only"> {booksRead === 1 ? "book" : "books"}</span>
          </span>
        </h2>

        {booksRead > 0 ? (
          <div className="mt-6">
            <BookGrid books={finishedBooks} />
          </div>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-linen bg-cream/60 px-5 py-6 text-center text-sm text-brown-500">
            No finished books in {year} yet. When you finish a book, move it to your Read shelf
            from its page and it will show up here.{" "}
            <Link href="/bookshelf" className="font-medium text-olive-700 underline-offset-4 hover:underline">
              Go to My Bookshelf
            </Link>
          </p>
        )}
      </section>
    </>
  );
}

/** Shown instead of the form when looking back at a past year's goal. */
function PastYearNote({ year }) {
  return (
    <div className="rounded-3xl border border-linen bg-cream/70 p-6 sm:p-8">
      <h2 className="font-serif text-xl font-semibold text-brown-900">A look back at {year}</h2>
      <p className="mt-2 text-sm leading-relaxed text-brown-700">
        {year} is in the past, so this goal can&apos;t be changed. It stays here so you can
        look back on how your reading year went.
      </p>
    </div>
  );
}

/** ← 2025 · 2026 · 2027 → links for switching years. */
function YearNav({ year, thisYear }) {
  const linkClass =
    "inline-flex items-center gap-1.5 rounded-full border border-linen bg-cream px-3.5 py-1.5 text-sm font-medium text-brown-700 transition hover:border-brown-300 hover:bg-parchment";

  return (
    <nav aria-label="Choose a year" className="mt-4 flex flex-wrap items-center gap-2">
      {year > YEAR_MIN && (
        <Link href={`/goals?year=${year - 1}`} className={linkClass} scroll={false}>
          <ArrowRightIcon className="h-4 w-4 rotate-180" />
          {year - 1}
        </Link>
      )}
      <span aria-current="page" className="rounded-full bg-olive-500 px-4 py-1.5 text-sm font-semibold text-cream">
        {year}
      </span>
      {year < YEAR_MAX && (
        <Link href={`/goals?year=${year + 1}`} className={linkClass} scroll={false}>
          {year + 1}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      )}
      {year !== thisYear && (
        <Link href="/goals" className="ml-1 text-sm font-medium text-olive-700 underline-offset-4 hover:underline">
          Back to {thisYear}
        </Link>
      )}
    </nav>
  );
}

/** Placeholder shown while the goal loads. */
function GoalsLoading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading your reading goal…</span>
      <div className="mt-4 h-8 w-56 animate-pulse rounded-full bg-parchment" aria-hidden="true" />
      <div className="mt-8 h-56 animate-pulse rounded-3xl bg-parchment/70" aria-hidden="true" />
      <div className="mt-14 h-9 w-72 animate-pulse rounded-lg bg-parchment" aria-hidden="true" />
      <div className="mt-6">
        <BookGridSkeleton count={6} />
      </div>
    </div>
  );
}
