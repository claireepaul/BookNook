import Link from "next/link";
import { BookIcon } from "@/components/icons";

/** The BookNook name and icon, linking back to the homepage. */
export default function Logo({ light = false }) {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="BookNook home">
      <span
        className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
          light
            ? "bg-cream/15 text-cream"
            : "bg-olive-500 text-cream group-hover:bg-olive-700"
        }`}
      >
        <BookIcon className="h-5 w-5" />
      </span>
      <span
        className={`font-serif text-2xl font-semibold tracking-tight ${
          light ? "text-cream" : "text-brown-900"
        }`}
      >
        Book<span className={light ? "text-sage-300" : "text-olive-500"}>Nook</span>
      </span>
    </Link>
  );
}
