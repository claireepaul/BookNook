import { StarIcon } from "@/components/icons";

/** Shows a 1–5 star rating. Reusable on the Community page later. */
export default function StarRating({ rating, max = 5 }) {
  return (
    <span className="flex shrink-0 text-[#c9963b]" aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <StarIcon key={i} className="h-3.5 w-3.5" filled={i < rating} />
      ))}
    </span>
  );
}
