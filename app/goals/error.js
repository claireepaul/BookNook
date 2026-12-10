/*
  app/goals/error.js — shown if Reading Goals breaks, for example when
  Supabase can't be reached.

  It must be a Client Component ("use client") because the "Try again"
  button runs in the browser. Like the other error pages, it never shows
  the technical error to visitors: it's logged for debugging instead.
*/
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TargetIcon } from "@/components/icons";

export default function GoalsError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-parchment text-brown-700">
        <TargetIcon className="h-8 w-8" />
      </span>
      <h1 className="font-serif text-3xl font-semibold text-brown-900 sm:text-4xl">
        We couldn&apos;t open your reading goals
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-brown-700">
        Something went wrong while fetching your goal. Your goal and books are safe, so please try
        again in a moment.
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
          href="/discover"
          className="rounded-full border border-brown-300 px-6 py-2.5 font-medium text-brown-900 transition hover:bg-parchment"
        >
          Browse Discover
        </Link>
      </div>
    </section>
  );
}
