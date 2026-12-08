/*
  components/Bookshelf.js — the virtual wooden bookcase.

  It receives `shelves` as a prop: [{ id, name, books: [...] }, ...].
  It doesn't care where that data comes from (sample data now, Supabase later).

  The wood look comes from the .wood-frame, .shelf-back and .shelf-plank
  classes in app/globals.css.
*/
import BookCover from "@/components/BookCover";

// Slightly different widths make the row feel like real, mismatched books.
// Each entry gives a width for phones, tablets (sm:) and desktops (lg:).
const BOOK_SIZES = [
  "w-[5.25rem] sm:w-24 lg:w-[7.25rem]",
  "w-[4.75rem] sm:w-[5.5rem] lg:w-[6.5rem]",
  "w-20 sm:w-[6.25rem] lg:w-[7rem]",
  "w-[4.5rem] sm:w-[5.25rem] lg:w-[6.25rem]",
];

export default function Bookshelf({ shelves }) {
  return (
    <div className="wood-frame rounded-2xl p-3 sm:p-4">
      {/* Top "crown" trim of the bookcase */}
      <div className="mb-3 flex items-center justify-center">
        <span className="rounded-sm bg-brown-300/90 px-4 py-1 font-serif text-xs font-semibold tracking-[0.2em] text-brown-900 uppercase shadow-sm">
          The BookNook Shelf
        </span>
      </div>

      <div className="space-y-4 sm:space-y-5">
        {shelves.map((shelf, shelfIndex) => (
          <Shelf key={shelf.id} shelf={shelf} decor={DECOR[shelfIndex % DECOR.length]} />
        ))}
      </div>
    </div>
  );
}

function Shelf({ shelf, decor: Decor }) {
  return (
    <section aria-label={shelf.name}>
      <div className="shelf-back rounded-t-md">
        <ul className="no-scrollbar flex snap-x items-end gap-3 overflow-x-auto px-4 pt-6 sm:gap-4 sm:px-6 sm:pt-8 lg:justify-center">
          {shelf.books.map((book, i) => (
            <li key={book.id} className="shrink-0 snap-start">
              <figure className="group relative">
                <BookCover
                  book={book}
                  className={`${BOOK_SIZES[(i + shelf.name.length) % BOOK_SIZES.length]} transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-[-1deg]`}
                />
                {/* Title label that fades in on hover (desktop) */}
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black/80 to-transparent px-1.5 pt-6 pb-1.5 text-[0.65rem] leading-tight text-cream opacity-0 transition duration-300 group-hover:-translate-y-2 group-hover:opacity-100">
                  <span className="block font-semibold">{book.title}</span>
                  <span className="block text-cream/75">{book.author}</span>
                </figcaption>
              </figure>
            </li>
          ))}
          <li className="shrink-0" aria-hidden="true">
            <Decor />
          </li>
        </ul>
      </div>

      {/* The plank the books stand on, with a little brass name plate */}
      <div className="shelf-plank relative h-4 rounded-b-sm sm:h-5">
        <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-sm bg-gradient-to-b from-[#e8cf98] to-[#b8955a] px-3 py-0.5 text-[0.65rem] font-semibold tracking-wider text-brown-900 uppercase shadow">
          {shelf.name}
        </span>
      </div>
    </section>
  );
}

/* ---------- Small decorations, one per shelf ---------- */

function Plant() {
  return (
    <div className="flex w-14 flex-col items-center sm:w-16">
      <div className="relative h-14 w-full">
        <span className="absolute bottom-0 left-1/2 h-12 w-5 -translate-x-[90%] -rotate-[25deg] rounded-[100%_0] bg-sage-500" />
        <span className="absolute bottom-0 left-1/2 h-14 w-5 -translate-x-1/2 rounded-[100%_0] bg-sage-700" />
        <span className="absolute bottom-0 left-1/2 h-11 w-5 -translate-x-[10%] rotate-[25deg] rounded-[0_100%] bg-sage-300" />
      </div>
      <div className="h-9 w-11 rounded-b-lg rounded-t-sm bg-gradient-to-b from-[#c9805a] to-[#a35f3e] shadow-md sm:w-12" />
    </div>
  );
}

function BookStack() {
  const spines = ["bg-olive-500", "bg-brown-300", "bg-sage-700"];
  return (
    <div className="flex w-20 flex-col items-center gap-0.5 sm:w-24">
      {spines.map((color, i) => (
        <span
          key={color}
          className={`block h-4 rounded-sm shadow ${color}`}
          style={{ width: `${88 - i * 8}%`, marginLeft: `${i * 6}%` }}
        />
      ))}
    </div>
  );
}

function Mug() {
  return (
    <div className="relative mr-3 flex w-12 flex-col items-center">
      {/* steam */}
      <span className="mb-1 h-5 w-1 rounded-full bg-cream/30 blur-[1px]" />
      <div className="relative h-10 w-10 rounded-b-xl rounded-t-sm bg-cream shadow-md">
        <span className="absolute top-2 -right-3 h-5 w-4 rounded-r-full border-4 border-l-0 border-cream" />
        <span className="absolute inset-x-1 top-1.5 h-1 rounded-full bg-brown-700/70" />
      </div>
    </div>
  );
}

const DECOR = [Plant, BookStack, Mug];
