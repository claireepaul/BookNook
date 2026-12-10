/*
  app/discover/error.js — shown if the Discover page breaks, for example
  when Supabase can't be reached.

  Next.js shows this instead of the page whenever something on
  /discover throws an error. It must be a Client Component ("use client")
  because the "Try again" button runs in the browser.

  We never show the technical error message to visitors: it's logged to
  the browser console for debugging, and the server logs have the details.
*/
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BookIcon } from "@/components/icons";

export default function DiscoverError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-parchment text-brown-700">
        <BookIcon className="h-8 w-8" />
      </span>
      <h1 className="font-serif text-3xl font-semibold text-brown-900 sm:text-4xl">
        We couldn&apos;t open the catalog
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-brown-700">
        Something went wrong while fetching the books. Please try again in a moment.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-olive-500 px-6 py-2.5 font-medium text-cream transition hover:bg-olive-700"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-brown-300 px-6 py-2.5 font-medium text-brown-900 transition hover:bg-parchment"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
