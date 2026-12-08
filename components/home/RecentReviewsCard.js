import DashboardCard from "@/components/home/DashboardCard";
import StarRating from "@/components/StarRating";

/** A short list of the latest community reviews. */
export default function RecentReviewsCard({ reviews, className = "" }) {
  return (
    <DashboardCard title="Fresh from the Community" className={className}>
      <ul className="divide-y divide-linen">
        {reviews.map((review) => (
          <li key={review.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-brown-900">
                {review.book.title}
              </p>
              <StarRating rating={review.rating} />
            </div>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-brown-700">
              “{review.text}”
            </p>
            <p className="mt-1 text-xs text-sage-700">— {review.reviewer}</p>
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
