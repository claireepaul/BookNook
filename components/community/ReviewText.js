/*
  components/community/ReviewText.js — a review's text on a Community card,
  with "Read more" / "Show less" for long reviews.

  Short reviews are shown in full. Long ones (lots of characters or line
  breaks) start cut off after about four lines; the button opens or
  closes the rest. "use client" is needed because the button changes what
  is shown.

  The button sits above the card's book link (relative z-10), so clicking
  it opens the text instead of going to the book page.
*/
"use client";

import { useId, useState } from "react";

// Roughly four lines at the card's narrowest width.
const LONG_TEXT_CHARACTERS = 280;
const LONG_TEXT_LINES = 4;

export default function ReviewText({ text }) {
  const [expanded, setExpanded] = useState(false);
  const textId = useId();
  const isLong = text.length > LONG_TEXT_CHARACTERS || text.split("\n").length > LONG_TEXT_LINES;

  return (
    <div className="mt-3">
      <p
        id={textId}
        className={`leading-relaxed break-words whitespace-pre-line text-brown-700 ${
          isLong && !expanded ? "line-clamp-4" : ""
        }`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={textId}
          className="relative z-10 mt-1 rounded text-sm font-medium text-olive-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-500"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
