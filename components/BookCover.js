/*
  components/BookCover.js — one book cover that looks like a physical book.

  It tries to load the real cover image. If that fails (no internet, or
  Open Library has no cover for the book), it draws a simple typographic
  cover from the book's title, author and color.

  "use client" is needed because it reacts to the image failing to load.
*/
"use client";

import { useEffect, useRef, useState } from "react";

export default function BookCover({ book, className = "" }) {
  const [failed, setFailed] = useState(!book.coverUrl);
  const imgRef = useRef(null);

  // An image can fail before the page's JavaScript has started, which would
  // skip onError. This check catches that case once the component runs.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-[2px_4px_4px_2px] shadow-book ${className}`}
    >
      {failed ? (
        <FallbackCover book={book} />
      ) : (
        // A plain <img> is used on purpose: it avoids extra image-domain setup
        // in next.config.mjs while we're using sample data.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={book.coverUrl}
          alt={`Cover of ${book.title} by ${book.author}`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}

      {/* Spine crease + soft shine so every cover looks like a real book */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/35 via-white/10 to-transparent" />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/10" />
    </div>
  );
}

function FallbackCover({ book }) {
  return (
    <div
      role="img"
      aria-label={`Cover of ${book.title} by ${book.author}`}
      className="flex h-full w-full flex-col justify-between p-[10%] text-center text-cream"
      style={{ backgroundColor: book.color ?? "#6e4a2e" }}
    >
      <span className="mx-auto h-px w-1/2 bg-cream/50" />
      <span className="font-serif text-[clamp(0.6rem,1.4vw,0.95rem)] leading-tight font-semibold">
        {book.title}
      </span>
      <span className="text-[clamp(0.5rem,1vw,0.7rem)] uppercase tracking-wider text-cream/75">
        {book.author}
      </span>
    </div>
  );
}
