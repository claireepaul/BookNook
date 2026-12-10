/*
  components/goals/GoalProgress.js — the progress ring on /goals:
  "3 of 24 books · 12%".

  It uses the same ring design as the homepage's ReadingGoalCard, which
  shows the same real goal in a smaller card. The ring is a circle's outline with
  part of it hidden: strokeDashoffset hides the part of the goal that
  isn't done yet.

  For a past year (`past`), the text looks back instead of cheering the
  reader on: "You read 9 of 12 books in 2025."
*/

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function GoalProgress({ year, targetBooks, booksRead, past = false }) {
  const progress = Math.min(booksRead / targetBooks, 1);
  const booksLeft = Math.max(targetBooks - booksRead, 0);
  // Round DOWN, so 199 of 200 shows 99%, not 100%.
  const percent = Math.floor(progress * 100);
  const offset = CIRCUMFERENCE * (1 - progress);
  const plural = (n) => (n === 1 ? "book" : "books");

  return (
    <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
      <div
        role="progressbar"
        aria-label={`${year} reading goal progress`}
        aria-valuemin={0}
        aria-valuemax={targetBooks}
        aria-valuenow={Math.min(booksRead, targetBooks)}
        aria-valuetext={`${booksRead} of ${targetBooks} ${plural(targetBooks)} read`}
        className="relative h-40 w-40 shrink-0"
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
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <p>
            <span className="block font-serif text-4xl font-semibold text-brown-900">{booksRead}</span>
            <span className="text-sm text-brown-500">of {targetBooks}</span>
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.18em] text-sage-700 uppercase">
          {year} Reading Goal
        </p>
        {past ? (
          <>
            <p className="font-serif text-2xl font-semibold text-brown-900">
              {booksLeft === 0 ? "Goal reached 🎉" : `${percent}% of your goal`}
            </p>
            <p className="leading-relaxed text-brown-700">
              {booksRead > targetBooks
                ? `You read ${booksRead} ${plural(booksRead)} in ${year}, beating your goal of ${targetBooks}.`
                : `You read ${booksRead} of ${targetBooks} ${plural(targetBooks)} in ${year}.`}
            </p>
          </>
        ) : (
          <>
            <p className="font-serif text-2xl font-semibold text-brown-900">
              {booksLeft === 0 ? "You reached your goal! 🎉" : `${percent}% there!`}
            </p>
            <p className="leading-relaxed text-brown-700">
              {booksRead} of {targetBooks} {plural(targetBooks)} read.{" "}
              {booksLeft === 0
                ? "Every book from here is a bonus."
                : `Just ${booksLeft} more ${plural(booksLeft)} to reach your ${year} goal.`}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
