/*
  components/discover/GenreFilter.js — the "All / Classic / Fiction …" chips.

  Each chip is a plain link that puts the genre in the address, like
  /discover?genre=Classic. That means:
    • it works even before the page's JavaScript has loaded,
    • a filtered page can be bookmarked or shared,
    • the browser's Back button undoes a filter.
  The server reads the address and shows only that genre's books.

  If there's a search (?q=austen), every chip keeps it, so switching
  genres doesn't lose what you typed. The counts are always the whole
  catalog's, so they don't jump around while you search.
*/
import Link from "next/link";
import { discoverUrl } from "@/lib/search";

export default function GenreFilter({ genres, selected, query, total }) {
  return (
    <nav aria-label="Filter books by genre">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Chip href={discoverUrl({ q: query })} active={!selected} label="All" count={total} />
        </li>
        {genres.map((genre) => (
          <li key={genre.name}>
            <Chip
              href={discoverUrl({ q: query, genre: genre.name })}
              active={selected === genre.name}
              label={genre.name}
              count={genre.count}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Chip({ href, active, label, count }) {
  return (
    <Link
      href={href}
      scroll={false} // keep the page where it is when switching genres
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
        active
          ? "border-olive-500 bg-olive-500 text-cream shadow-sm"
          : "border-linen bg-cream text-brown-700 hover:border-brown-300 hover:bg-parchment hover:text-brown-900"
      }`}
    >
      {label}
      <span className={`text-xs ${active ? "text-cream/80" : "text-brown-500"}`}>
        {count}
        <span className="sr-only"> {count === 1 ? "book" : "books"}</span>
      </span>
    </Link>
  );
}
