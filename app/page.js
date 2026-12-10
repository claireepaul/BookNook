/*
  app/page.js — the Home dashboard (the "/" URL).

  This page:
    1. asks lib/books.js for the data it needs, and
    2. passes that data to components as props.

  It never imports sample data directly, which is what lets us switch to
  Supabase later by changing lib/books.js only.

  The reading-goal card is the reader's own, real goal: it depends on who
  is visiting, so it loads in its own <Suspense> (HomeGoalCard.js) while
  the rest of the page stays pre-built.
*/
import { Suspense } from "react";
import Link from "next/link";
import Bookshelf from "@/components/Bookshelf";
import CurrentlyReadingCard from "@/components/home/CurrentlyReadingCard";
import HomeGoalCard from "@/components/home/HomeGoalCard";
import { ReadingGoalCardSkeleton } from "@/components/home/ReadingGoalCard";
import RecentReviewsCard from "@/components/home/RecentReviewsCard";
import FeatureCards from "@/components/home/FeatureCards";
import { LeafIcon } from "@/components/icons";
import {
  getHomeShelves,
  getCurrentlyReading,
  getRecentReviews,
} from "@/lib/books";

export default async function HomePage() {
  // Promise.all loads all three pieces of data at the same time.
  const [shelves, currentlyReading, recentReviews] = await Promise.all([
    getHomeShelves(),
    getCurrentlyReading(),
    getRecentReviews(),
  ]);

  return (
    <>
      {/* ---------- Hero + virtual bookshelf (the centerpiece) ---------- */}
      <section className="relative overflow-hidden">
        {/* Soft decorative color blobs in the background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-sage-300/40 blur-3xl" />
          <div className="absolute top-40 -right-24 h-96 w-96 rounded-full bg-brown-300/30 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-1.5 text-xs font-semibold tracking-wider text-olive-700 uppercase">
              <LeafIcon className="h-4 w-4" />
              Your cozy corner for books
            </p>
            <h1 className="font-serif text-4xl leading-[1.15] font-semibold text-brown-900 sm:text-5xl">
              Find your next favorite book,{" "}
              {/* Line break on larger screens only, so the phrase stays together */}
              <br className="hidden sm:block" />
              <em className="text-olive-500">one shelf at a time.</em>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-brown-700 sm:text-lg">
              Browse beautiful shelves, track what you&apos;re reading, set goals
              that feel good, and swap recommendations with readers who love
              books as much as you do.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/discover"
                className="rounded-full bg-olive-500 px-7 py-3 font-medium text-cream shadow-md transition hover:bg-olive-700"
              >
                Discover Books
              </Link>
              <Link
                href="/bookshelf"
                className="rounded-full border border-brown-300 bg-cream/70 px-7 py-3 font-medium text-brown-900 transition hover:border-brown-500 hover:bg-parchment"
              >
                View My Shelf
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-5xl sm:mt-12">
            <Bookshelf shelves={shelves} />
            <p className="mt-3 text-center text-xs text-brown-500 lg:hidden">
              Swipe each shelf to browse →
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Reading dashboard ---------- */}
      <section className="bg-parchment/70 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Your Reading Nook"
            title="Welcome back, reader"
            text="A quick look at your reading life. (Your reading goal is your own; the other two cards still show sample data for now.)"
          />
          <div className="mt-10 grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
            <CurrentlyReadingCard reading={currentlyReading} />
            <Suspense fallback={<ReadingGoalCardSkeleton />}>
              <HomeGoalCard />
            </Suspense>
            <RecentReviewsCard reviews={recentReviews} className="md:col-span-2 lg:col-span-1" />
          </div>
        </div>
      </section>

      {/* ---------- Feature overview ---------- */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Explore BookNook"
            title="Everything a book lover needs"
          />
          <div className="mt-10">
            <FeatureCards />
          </div>
        </div>
      </section>

      {/* ---------- Quote banner ---------- */}
      <section className="px-4 pb-16 sm:px-6">
        <figure className="mx-auto max-w-4xl rounded-3xl bg-olive-700 px-6 py-12 text-center text-cream shadow-lg sm:px-12">
          <blockquote className="font-serif text-2xl leading-snug italic sm:text-3xl">
            “A room without books is like a body without a soul.”
          </blockquote>
          <figcaption className="mt-4 text-sm tracking-wider text-sage-300 uppercase">
            — Marcus Tullius Cicero
          </figcaption>
        </figure>
      </section>
    </>
  );
}

/** A small reusable heading used by the homepage sections. */
function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold tracking-[0.18em] text-sage-700 uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-3xl font-semibold text-brown-900 sm:text-4xl">
        {title}
      </h2>
      {text && <p className="mt-3 leading-relaxed text-brown-700">{text}</p>}
    </div>
  );
}
