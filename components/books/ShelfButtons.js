/*
  components/books/ShelfButtons.js — "Want to Read / Currently Reading / Read".

  Shown on a book page to logged-in readers (see ShelfPanel.js).
  Each button sends its shelf to the setShelf Server Action
  (app/books/actions.js), which adds the book or moves it there.

  `current` is the shelf the book is on now (or null). That shelf's button
  is highlighted with a ✓; picking another one moves the book.
  "use client" is needed because the buttons react while saving.
*/
"use client";

import { useActionState } from "react";
import { setShelf } from "@/app/books/actions";
import { FormMessage } from "@/components/auth/FormParts";
import { SHELVES, shelfLabel } from "@/lib/shelves";

export default function ShelfButtons({ bookId, current }) {
  const [state, action, pending] = useActionState(setShelf, {});

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="bookId" value={bookId} />

      <p className="text-sm text-brown-700">
        {current ? (
          <>
            <span className="font-semibold text-olive-700">✓ On your {shelfLabel(current)} shelf.</span>{" "}
            Move it anytime:
          </>
        ) : (
          "Add this book to one of your shelves:"
        )}
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a shelf">
        {SHELVES.map((shelf) => {
          const isCurrent = shelf.key === current;
          return (
            <button
              key={shelf.key}
              type="submit"
              name="shelf"
              value={shelf.key}
              disabled={pending}
              aria-pressed={isCurrent}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition disabled:cursor-wait disabled:opacity-70 ${
                isCurrent
                  ? "border-olive-500 bg-olive-500 text-cream shadow-sm"
                  : "border-brown-300 bg-cream text-brown-900 hover:border-brown-500 hover:bg-parchment"
              }`}
            >
              {isCurrent && "✓ "}
              {shelf.label}
            </button>
          );
        })}
      </div>

      {pending ? (
        <p className="text-sm text-brown-500" role="status">
          Saving…
        </p>
      ) : (
        <FormMessage tone={state.tone}>{state.message}</FormMessage>
      )}
    </form>
  );
}
