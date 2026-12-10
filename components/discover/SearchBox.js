/*
  components/discover/SearchBox.js — "Search by title or author".

  It's a simple form: pressing Enter (or the Search button) puts the text
  in the address, like /discover?q=austen. Next.js's <Form> makes that a
  quick in-page navigation, and it still works before JavaScript loads.
  Because the search lives in the address, it can be bookmarked, and the
  browser's Back and Forward buttons step through earlier searches.

  If a genre is chosen, a hidden field sends it along too, so searching
  keeps the genre filter.
*/
import Form from "next/form";
import Link from "next/link";
import { SearchIcon, CloseIcon } from "@/components/icons";
import { SEARCH_MAX_LENGTH, discoverUrl } from "@/lib/search";

export default function SearchBox({ query, genre }) {
  return (
    <Form action="/discover" role="search" scroll={false} className="flex w-full max-w-xl gap-2">
      <div className="relative flex-1">
        <label htmlFor="discover-search" className="sr-only">
          Search books by title or author
        </label>
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-brown-500"
        />
        <input
          // A new key when the search changes (e.g. after Back/Forward)
          // makes the box show the search from the address again.
          key={query}
          id="discover-search"
          name="q"
          type="search"
          defaultValue={query}
          maxLength={SEARCH_MAX_LENGTH}
          placeholder="Search by title or author"
          autoComplete="off"
          enterKeyHint="search"
          className="w-full rounded-full border border-linen bg-cream py-2.5 pr-11 pl-11 text-brown-900 shadow-sm placeholder:text-brown-500 focus:border-olive-500 focus:ring-2 focus:ring-olive-500/25 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <Link
            href={discoverUrl({ genre })}
            scroll={false}
            className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-brown-500 transition hover:bg-parchment hover:text-brown-900"
          >
            <CloseIcon aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only">Clear search</span>
          </Link>
        )}
      </div>

      {/* Keep the chosen genre when searching */}
      {genre && <input type="hidden" name="genre" value={genre} />}

      <button
        type="submit"
        className="rounded-full bg-olive-500 px-5 py-2.5 font-medium text-cream shadow-sm transition hover:bg-olive-700"
      >
        Search
      </button>
    </Form>
  );
}
