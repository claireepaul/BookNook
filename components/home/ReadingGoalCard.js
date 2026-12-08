import DashboardCard from "@/components/home/DashboardCard";

// Size of the circular progress ring (in SVG units).
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Shows yearly reading-goal progress as a ring. */
export default function ReadingGoalCard({ goal }) {
  const { year, targetBooks, booksRead } = goal;
  const progress = Math.min(booksRead / targetBooks, 1);
  const booksLeft = Math.max(targetBooks - booksRead, 0);

  // The ring is drawn by hiding part of a circle's outline:
  // strokeDashoffset hides the portion of the goal that isn't done yet.
  const offset = CIRCUMFERENCE * (1 - progress);

  return (
    <DashboardCard title={`${year} Reading Goal`}>
      <div className="flex items-center gap-5">
        <div className="relative h-28 w-28 shrink-0">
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
          <div className="absolute inset-0 grid place-items-center text-center">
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
            {Math.round(progress * 100)}% there!
          </p>
          <p className="text-sm leading-relaxed text-brown-700">
            {booksLeft === 0
              ? "You reached your goal. Time to set a new one?"
              : `Just ${booksLeft} more ${booksLeft === 1 ? "book" : "books"} to reach your goal this year.`}
          </p>
        </div>
      </div>
    </DashboardCard>
  );
}
