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
| [Supabase](https://supabase.com) | Database and user accounts (sign up, sign in, log out) |
| `@supabase/ssr` | Keeps Supabase logins in cookies so the server knows who's visiting |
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

### User accounts (Supabase Auth)

Sign-up uses Supabase's **default** confirmation email (no custom SMTP or
template needed). One-time setting in the Supabase dashboard:

- **Authentication → URL Configuration**
  - Site URL: `http://localhost:3000` (change to the Vercel URL when deployed)
  - Redirect URLs: add `http://localhost:3000/**` (the `**` wildcard is required)

When deploying, also set `SITE_URL` (e.g. `https://your-app.vercel.app`) in
Vercel, so sign-up emails link back to the right address (see `lib/site-url.js`).

How it works:

- **Sign up** (`/signup`) sends the username in the sign-up data. The
  `handle_new_user` database trigger reads it and creates the `profiles` row.
  Passwords are handled only by Supabase Auth and never stored by BookNook.
- **Confirm** (`/auth/confirm`): Supabase confirms the email, then sends the
  browser here with a one-time code. Opened in the same browser as sign-up, it
  signs the user in; in another browser it says "confirmed, please sign in".
- **Sign in / log out** use Server Actions in `app/auth/actions.js`.
- **Members-only pages** (`/bookshelf`, `/goals`, `/account`) are checked
  on the server by `requireUser()` in `lib/auth.js`. `proxy.js` also redirects
  logged-out visitors early and keeps sessions fresh, but the server check is
  the real protection (plus Row Level Security in the database).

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
  bookshelf/page.js     ( /bookshelf )  members only, placeholder for now
  goals/page.js         ( /goals )      members only, placeholder for now
  community/page.js     ( /community )  placeholder for now
  signup/, login/       ( /signup, /login ) account forms
  account/page.js       ( /account )    your profile (members only)
  auth/actions.js       Sign up, sign in and log out (Server Actions)
  auth/confirm/route.js Where the "confirm your email" link lands

proxy.js                Runs before each page: refreshes logins

components/             Reusable building blocks
  Navbar.js, Footer.js, Logo.js
  NavAuth.js            Sign in / @username area of the navbar
  auth/                 Login and sign-up forms, card frame, RequireLogin
  Bookshelf.js          The virtual wooden bookcase (homepage centerpiece)
  BookCover.js          A single book cover, with a fallback design
  StarRating.js, ComingSoon.js, icons.js
  home/                 Cards used only on the homepage dashboard

lib/
  books.js              ⭐ The ONLY place that knows where data comes from
  navigation.js         Main sections, and which pages are members only
  auth.js               ⭐ "Who is logged in?" (getCurrentUser, requireUser)
  validation.js         Username, email and password rules
  site-url.js           Trusted BookNook web addresses (for email links)
  supabase/public.js    Logged-out connection (cached homepage bookcase)
  supabase/server.js    Connection that knows who's logged in (cookies)
  supabase/proxy.js     Session refresh used by proxy.js
  supabase/config.js    Reads the URL and publishable key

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
- [x] Supabase authentication: sign up, sign in, log out, account page
- [ ] Stage 6: Personal data (shelves, goals, reviews) for signed-in users
- [ ] Stage 7: GitHub and Vercel deployment

---

*Made for MIS325*
