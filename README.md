# 📚 BookNook

A cozy social book discovery and reading platform, built for **MIS 325**.

BookNook lets readers browse beautiful virtual bookshelves, track what they're
reading, set yearly reading goals, and share reviews with a community.

## Tech stack

| Tool | What it does |
|---|---|
| [Next.js](https://nextjs.org) (App Router, JavaScript) | The web framework: pages, routing, building the site |
| [Tailwind CSS](https://tailwindcss.com) | Styling with utility classes and our custom color palette |
| `next/font` | Loads Playfair Display (headings) and Inter (body text) |
| [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers) | Free book cover images, looked up by ISBN |
| [Supabase](https://supabase.com) | Database (connected); user accounts *(later stage)* |
| GitHub + Vercel *(later stage)* | Code hosting and deployment |

## Running the project

You need [Node.js](https://nodejs.org) (LTS) installed.

```bash
npm install      # first time only: downloads the packages
npm run dev      # starts the site at http://localhost:3000
```

Other commands:

```bash
npm run lint     # checks the code for common mistakes
npm run build    # builds the production version (what Vercel will run)
```

## Connecting to Supabase

The homepage bookcase reads its books and shelves from Supabase.

1. Copy `.env.example` to a new file named `.env.local`.
2. In the Supabase dashboard, copy your **Project URL** and **Publishable key**
   (Project Settings → API Keys / Data API) into `.env.local`.
3. Restart `npm run dev`.

`.env.local` is ignored by Git and must never be committed. Never use the
Supabase **secret** (or `service_role`) key in this project.

Database files:

```
supabase/migrations/   The database structure (tables, rules, security policies)
supabase/seed.sql      Starter books and homepage collections
```

## Project structure

```
app/                    Pages. Each folder becomes a URL.
  layout.js             Shared shell for every page: fonts, navbar, footer
  page.js               Home dashboard  ( / )
  globals.css           Color palette, fonts and the wooden-shelf styles
  discover/page.js      ( /discover )   placeholder for now
  bookshelf/page.js     ( /bookshelf )  placeholder for now
  goals/page.js         ( /goals )      placeholder for now
  community/page.js     ( /community )  placeholder for now

components/             Reusable building blocks
  Navbar.js, Footer.js, Logo.js
  Bookshelf.js          The virtual wooden bookcase (homepage centerpiece)
  BookCover.js          A single book cover, with a fallback design
  StarRating.js, ComingSoon.js, icons.js
  home/                 Cards used only on the homepage dashboard

lib/
  books.js              ⭐ The ONLY place that knows where data comes from
  navigation.js         The list of main sections (used by navbar and footer)
  supabase/public.js    Read-only, logged-out Supabase connection

data/
  sampleBooks.js        Sample data still used by the dashboard cards
```

## How data flows (and why)

```
Supabase / sample data  →  lib/books.js  →  app/page.js  →  components (props)
                         (get… functions)    (await)        (just display)
```

`getHomeShelves()` reads from Supabase. The dashboard cards still use sample
data until user accounts are added. Pages never import data directly. They call
functions like `getHomeShelves()` from `lib/books.js`. As more data moves to
Supabase, we only rewrite the inside of those functions; the pages and
components stay the same.

## Color palette

Defined in `app/globals.css` and used as Tailwind classes (e.g. `bg-sage-100`, `text-olive-700`).

| Name | Use |
|---|---|
| `cream`, `parchment`, `linen` | Backgrounds and borders |
| `sage-100` … `sage-700` | Soft green accents |
| `olive-500` … `olive-900` | Buttons and strong accents |
| `brown-300` … `brown-900` | Text and wood tones |

## Build stages

- [x] **Stage 1:** Project setup and homepage
- [ ] Stage 2: Discover page (search and filters)
- [ ] Stage 3: My Bookshelf (Want to Read / Reading / Finished)
- [ ] Stage 4: Reading Goals
- [ ] Stage 5: Community and Reviews
- [x] Supabase database schema, seed data, and homepage bookcase connection
- [ ] Stage 6: Supabase authentication and personal data
- [ ] Stage 7: GitHub and Vercel deployment

---

*Made for MIS325*
