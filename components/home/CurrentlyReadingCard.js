import BookCover from "@/components/BookCover";
import DashboardCard from "@/components/home/DashboardCard";

/** Shows the book the user is reading and a progress bar. */
export default function CurrentlyReadingCard({ reading }) {
  const { book, currentPage, totalPages } = reading;
  const percent = Math.round((currentPage / totalPages) * 100);

  return (
    <DashboardCard title="Currently Reading">
      <div className="flex gap-4">
        <BookCover book={book} className="w-20 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <p className="font-serif text-lg leading-snug font-semibold text-brown-900">
              {book.title}
            </p>
            <p className="text-sm text-brown-500">{book.author}</p>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-brown-700">
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <span className="font-semibold text-olive-700">{percent}%</span>
            </div>
            {/* Progress bar: the inner bar's width is the percentage */}
            <div
              className="h-2.5 overflow-hidden rounded-full bg-sage-100"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${percent}% of ${book.title} read`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sage-500 to-olive-500"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}
