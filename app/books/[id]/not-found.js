/*
  app/books/[id]/not-found.js — shown for a book address that doesn't
  exist, like /books/999 or /books/abc.

  app/books/[id]/page.js calls notFound() when there's no such book, and
  Next.js shows this page instead, with a "404 Not Found" status so
  search engines know the page isn't real.
*/
import Link from "next/link";
import { BookIcon } from "@/components/icons";

export default function BookNotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-sage-100 text-olive-700">
        <BookIcon className="h-8 w-8" />
      </span>
      <h1 className="font-serif text-3xl font-semibold text-brown-900 sm:text-4xl">
        We couldn&apos;t find that book
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-brown-700">
        It may have wandered off the shelf, or the link might be mistyped.
        Let&apos;s find you another good read.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/discover"
          className="rounded-full bg-olive-500 px-6 py-2.5 font-medium text-cream transition hover:bg-olive-700"
        >
          Browse Discover
        </Link>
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
