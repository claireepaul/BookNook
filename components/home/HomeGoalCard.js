/*
  components/home/HomeGoalCard.js — loads the homepage's reading-goal card.

  It runs on the server and depends on who is visiting, so the homepage
  wraps it in <Suspense> (the rest of the homepage stays pre-built and
  fast). It reuses the Reading Goals code (lib/goals.js), so the homepage
  and /goals always agree:
    • the goal is this reader's goal for THIS year (Los Angeles time);
    • progress = books on their Read shelf finished this year.
  Only the numbers are passed to the card: no user ids reach the browser.

  If Supabase can't be reached, only this card shows a short message; the
  rest of the homepage still loads.
*/
import ReadingGoalCard, {
  GoalSignInCard,
  GoalUnavailableCard,
  NoGoalCard,
} from "@/components/home/ReadingGoalCard";
import { getCurrentUser } from "@/lib/auth";
import { currentReadingYear } from "@/lib/dates";
import { getBooksFinishedIn, getGoal } from "@/lib/goals";

export default async function HomeGoalCard() {
  const user = await getCurrentUser();
  if (!user) return <GoalSignInCard />;

  const year = currentReadingYear();
  let goal;
  let booksRead;
  try {
    const [savedGoal, finishedBooks] = await Promise.all([
      getGoal(user.id, year),
      getBooksFinishedIn(user.id, year),
    ]);
    goal = savedGoal;
    booksRead = finishedBooks.length;
  } catch {
    // lib/goals.js has already logged the details.
    return <GoalUnavailableCard />;
  }

  if (!goal) return <NoGoalCard year={year} booksRead={booksRead} />;
  return <ReadingGoalCard goal={{ year, targetBooks: goal.targetBooks, booksRead }} />;
}
