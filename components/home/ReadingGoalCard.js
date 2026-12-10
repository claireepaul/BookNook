/*
  components/home/ReadingGoalCard.js — the homepage's reading-goal card.

  It shows the signed-in reader's REAL goal for this year (loaded by
  components/home/HomeGoalCard.js), in one of these versions:
    • ReadingGoalCard     → the progress ring: "9 of 24".
    • NoGoalCard          → no goal for this year yet: a button to set one.
    • GoalSignInCard      → logged out: sign in, then go to /goals.
    • GoalUnavailableCard → Supabase couldn't be reached.
  They all use the same DashboardCard frame as the other homepage cards.
*/
import Link from "next/link";
import DashboardCard from "@/components/home/DashboardCard";

// Size of the circular progress ring (in SVG units).
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const plural = (n) => (n === 1 ? "book" : "books");

/** Shows yearly reading-goal progress as a ring. */
export default function ReadingGoalCard({ goal }) {
  const { year, targetBooks, booksRead } = goal;
  const progress = Math.min(booksRead / targetBooks, 1);
  const booksLeft = Math.max(targetBooks - booksRead, 0);
  // Round DOWN like the Goals page, so 23 of 24 never shows 100%.
  const percent = Math.floor(progress * 100);

  // The ring is drawn by hiding part of a circle's outline:
  // strokeDashoffset hides the portion of the goal that isn't done yet.
  const offset = CIRCUMFERENCE * (1 - progress);

  return (
    <DashboardCard title={`${year} Reading Goal`}>
      <div className="flex items-center gap-5">
        <div
          role="progressbar"
          aria-label={`${year} reading goal progress`}
          aria-valuemin={0}
          aria-valuemax={targetBooks}
          aria-valuenow={Math.min(booksRead, targetBooks)}
          aria-valuetext={`${booksRead} of ${targetBooks} ${plural(targetBooks)} read`}
          className="relative h-28 w-28 shrink-0"
        >
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="10" className="stroke-sage-100" />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              className="stroke-olive-500"
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center" aria-hidden="true">
            <p>
              <span className="block font-serif text-3xl font-semibold text-brown-900">
                {booksRead}
              </span>
              <span className="text-xs text-brown-500">of {targetBooks}</span>
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="font-serif text-lg font-semibold text-brown-900">
            {booksLeft === 0 ? "Goal reached!" : `${percent}% there!`}
          </p>
          <p className="text-sm leading-relaxed text-brown-700">
            {booksLeft === 0
              ? "You reached your goal. Time to set a new one?"
              : `Just ${booksLeft} more ${plural(booksLeft)} to reach your goal this year.`}
          </p>
          <GoalLink>View your goals</GoalLink>
        </div>
      </div>
    </DashboardCard>
  );
}

/** Signed in, but no goal for this year yet. */
export function NoGoalCard({ year, booksRead }) {
  return (
    <DashboardCard title={`${year} Reading Goal`}>
      <p className="font-serif text-lg font-semibold text-brown-900">No {year} goal yet</p>
      <p className="mt-1 text-sm leading-relaxed text-brown-700">
        {booksRead > 0
          ? `You've finished ${booksRead} ${plural(booksRead)} so far this year. Set a goal to see your progress here.`
          : "Pick a number of books to read this year, and watch your progress grow here."}
      </p>
      <GoalButton href="/goals">Set a {year} goal</GoalButton>
    </DashboardCard>
  );
}

/** Logged out: sign in, then come back to /goals. */
export function GoalSignInCard() {
  const loginUrl = `/login?${new URLSearchParams({ next: "/goals" })}`;
  return (
    <DashboardCard title="Reading Goal">
      <p className="font-serif text-lg font-semibold text-brown-900">Set a yearly reading goal</p>
      <p className="mt-1 text-sm leading-relaxed text-brown-700">
        Sign in to choose how many books to read this year and track your progress.
      </p>
      <GoalButton href={loginUrl}>Sign in to set a goal</GoalButton>
    </DashboardCard>
  );
}

/** Supabase couldn't be reached: the rest of the homepage still works. */
export function GoalUnavailableCard() {
  return (
    <DashboardCard title="Reading Goal">
      <p className="text-sm leading-relaxed text-brown-700">
        We couldn&apos;t load your reading goal right now. Please try again in a moment.
      </p>
      <GoalLink>Go to Reading Goals</GoalLink>
    </DashboardCard>
  );
}

/** Placeholder while we check who's visiting. */
export function ReadingGoalCardSkeleton() {
  return (
    <DashboardCard title="Reading Goal">
      <span className="sr-only">Loading your reading goal…</span>
      <div className="flex items-center gap-5" aria-hidden="true">
        <div className="h-28 w-28 shrink-0 animate-pulse rounded-full border-[10px] border-sage-100" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 animate-pulse rounded bg-parchment" />
          <div className="h-4 w-full animate-pulse rounded bg-parchment" />
        </div>
      </div>
    </DashboardCard>
  );
}

function GoalButton({ href, children }) {
  return (
    <Link
      href={href}
      className="mt-4 inline-block rounded-full bg-olive-500 px-5 py-2 text-sm font-medium text-cream shadow-sm transition hover:bg-olive-700"
    >
      {children}
    </Link>
  );
}

function GoalLink({ children }) {
  return (
    <Link
      href="/goals"
      className="inline-block pt-1 text-sm font-medium text-olive-700 underline-offset-4 hover:underline"
    >
      {children}
    </Link>
  );
}
