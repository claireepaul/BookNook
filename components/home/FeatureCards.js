import Link from "next/link";
import {
  SearchIcon,
  ShelfIcon,
  TargetIcon,
  ChatIcon,
  ArrowRightIcon,
} from "@/components/icons";

// One card per main section of BookNook.
const FEATURES = [
  {
    href: "/discover",
    title: "Discover Books",
    text: "Browse by genre, mood and staff picks to find your next great read.",
    Icon: SearchIcon,
  },
  {
    href: "/bookshelf",
    title: "My Bookshelf",
    text: "Keep your want-to-read, reading and finished books in one cozy place.",
    Icon: ShelfIcon,
  },
  {
    href: "/goals",
    title: "Reading Goals",
    text: "Set a yearly goal and watch your progress grow, one chapter at a time.",
    Icon: TargetIcon,
  },
  {
    href: "/community",
    title: "Community & Reviews",
    text: "Share honest reviews and see what fellow readers are loving.",
    Icon: ChatIcon,
  },
];

export default function FeatureCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map(({ href, title, text, Icon }) => (
        <li key={href}>
          <Link
            href={href}
            className="group flex h-full flex-col rounded-2xl border border-linen bg-parchment/60 p-6 transition hover:-translate-y-1 hover:border-sage-300 hover:bg-white hover:shadow-lg"
          >
            <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-sage-100 text-olive-700 transition-colors group-hover:bg-olive-500 group-hover:text-cream">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="font-serif text-xl font-semibold text-brown-900">{title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-brown-700">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-olive-700">
              Explore
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
