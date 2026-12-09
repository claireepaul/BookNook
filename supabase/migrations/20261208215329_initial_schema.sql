-- =====================================================================
-- BookNook — initial database schema
-- =====================================================================
--
-- What this file creates (7 tables):
--   1. profiles          public info about each user (username, name)
--   2. books             the shared book catalog (Discover)
--   3. collections       curated homepage shelves ("Staff Picks")
--   4. collection_books  which books sit on which curated shelf, in order
--   5. user_books        each user's personal bookshelf entries
--   6. reviews           star ratings and written reviews
--   7. reading_goals     one yearly reading goal per user
--
-- How to read this file:
--   Lines starting with "--" are comments; the database ignores them.
--   Sections run top to bottom. Tables are created before the
--   security rules (RLS policies) that protect them.
--
-- STATUS: Successfully executed and verified in Supabase on December 8, 2026.
-- =====================================================================


-- =====================================================================
-- SECTION 0. Helper: keep "updated_at" current automatically
-- =====================================================================
-- Several tables have an updated_at column. Instead of remembering to set
-- it in the app every time, this small function runs before each UPDATE
-- and stamps the current time.
--
-- "set search_path = ''" is a Supabase security best practice: it makes
-- the function use only fully named objects, so it can't be tricked into
-- using a look-alike object from another schema.

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- =====================================================================
-- SECTION 1. profiles — public info about each user
-- =====================================================================
-- Supabase stores private login details (email, password) in its own
-- auth.users table. We never touch passwords. Each profile row shares
-- the SAME id as its auth.users row, which is how we link them.
--
-- "on delete cascade": if a user account is deleted, their profile is
-- deleted too (and, through later tables, their shelves, reviews, goals).

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,

  -- Username rules: 3–30 characters, only lowercase letters, numbers and
  -- underscores (e.g. "claire_reads"). Requiring lowercase means
  -- "Claire" and "claire" can't both exist. "unique" = no duplicates.
  username     text not null unique
               constraint profiles_username_format
               check (username ~ '^[a-z0-9_]{3,30}$'),

  display_name text
               constraint profiles_display_name_length
               check (char_length(display_name) <= 50),
  avatar_url   text,
  bio          text
               constraint profiles_bio_length
               check (char_length(bio) <= 500),
  created_at   timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 1b. Create a profile automatically when someone signs up
-- ---------------------------------------------------------------------
-- How the username gets here:
--   The sign-up form will call Supabase like this (in a later stage):
--
--     supabase.auth.signUp({
--       email, password,
--       options: { data: { username: "claire_reads", display_name: "Claire" } }
--     })
--
--   Supabase saves that "data" object on the new auth.users row in a
--   column called raw_user_meta_data. This trigger reads it from there.
--
-- If the username is missing or breaks the rules, the trigger raises an
-- error, and Supabase cancels the WHOLE sign-up, so there can never be an
-- account without a valid profile. The same happens if the username is
-- already taken (the "unique" rule above). The sign-up form will check
-- the username before submitting, so users see a friendly message.
--
-- "security definer" lets this function insert into profiles even
-- though regular users have no permission to insert profiles themselves.

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_username     text;
  new_display_name text;
begin
  -- Read the values sent from the sign-up form. lower() and trim() tidy
  -- them up (e.g. " Claire_Reads " becomes "claire_reads").
  new_username     := lower(trim(new.raw_user_meta_data ->> 'username'));
  new_display_name := nullif(trim(new.raw_user_meta_data ->> 'display_name'), '');

  if new_username is null or new_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception 'Sign-up needs a username of 3–30 lowercase letters, numbers or underscores.';
  end if;

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    new_username,
    -- If no display name was given, use the username. left(...) keeps
    -- it within the 50-character limit.
    left(coalesce(new_display_name, new_username), 50)
  );

  return new;
end;
$$;

-- Only the database itself should run this function, never a website visitor.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- "After a new row is added to auth.users, run handle_new_user()."
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- =====================================================================
-- SECTION 2. books — the shared catalog
-- =====================================================================
-- One row per book, no matter how many people shelve it.
-- "generated always as identity" = the database numbers rows 1, 2, 3...
-- on its own.

create table public.books (
  id             bigint generated always as identity primary key,
  title          text not null
                 constraint books_title_length check (char_length(title) between 1 and 300),
  author         text not null
                 constraint books_author_length check (char_length(author) between 1 and 200),

  -- 10- or 13-digit ISBN (the 10-digit kind may end in X). Optional, but
  -- no two books can share one. Used to fetch Open Library covers.
  isbn           text unique
                 constraint books_isbn_format check (isbn ~ '^([0-9]{9}[0-9X]|[0-9]{13})$'),

  genre          text,
  description    text,
  page_count     integer
                 constraint books_page_count_positive check (page_count > 0),
  published_year integer
                 constraint books_published_year_range check (published_year between 0 and 2100),
  cover_url      text,   -- optional: overrides the Open Library cover

  -- Color for the fallback cover, written like "#6e4a2e".
  color          text not null default '#6e4a2e'
                 constraint books_color_format check (color ~ '^#[0-9a-fA-F]{6}$'),

  created_at     timestamptz not null default now()
);

-- An index works like the index at the back of a textbook: it makes
-- searches faster. Discover will filter by genre often.
create index books_genre_idx on public.books (genre);


-- =====================================================================
-- SECTION 3. collections — curated homepage shelves
-- =====================================================================
-- e.g. "Staff Picks", "Cozy Classics". The same for every visitor.

create table public.collections (
  id          bigint generated always as identity primary key,

  -- Short web-friendly name, e.g. "staff-picks".
  slug        text not null unique
              constraint collections_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null,
  description text,
  sort_order  integer not null default 0,  -- lower numbers appear higher on the page
  created_at  timestamptz not null default now()
);


-- =====================================================================
-- SECTION 4. collection_books — which books are on which curated shelf
-- =====================================================================
-- A "join table": a book can be in many collections and a collection
-- holds many books, so each row records one pairing.
--
-- Two uniqueness rules:
--   * primary key (collection_id, book_id):
--       the same book can't appear twice on the same shelf.
--   * unique (collection_id, position):
--       two books can't occupy the same slot on the same shelf.
--
-- "deferrable initially deferred" waits until the end of a transaction to
-- check the position rule. That lets an admin swap two books' positions
-- (1 ↔ 2) without a temporary "duplicate position" error halfway through.

create table public.collection_books (
  collection_id bigint not null references public.collections (id) on delete cascade,
  book_id       bigint not null references public.books (id) on delete cascade,
  position      integer not null
                constraint collection_books_position_positive check (position > 0),

  primary key (collection_id, book_id),
  constraint collection_books_unique_position
    unique (collection_id, position) deferrable initially deferred
);

create index collection_books_book_id_idx on public.collection_books (book_id);


-- =====================================================================
-- SECTION 5. user_books — each user's personal bookshelf
-- =====================================================================
-- Each row means "this user has this book on this shelf".
-- Moving a book between shelves just changes "status".
--
-- "default auth.uid()": if the app doesn't send user_id, the database
-- fills in the logged-in user's id automatically.
--
-- Book references have no "on delete cascade": the database refuses to
-- delete a book that's on someone's shelf, so nobody's data vanishes by
-- accident.

create table public.user_books (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid()
               references public.profiles (id) on delete cascade,
  book_id      bigint not null references public.books (id),

  -- Only these three values are allowed.
  status       text not null
               constraint user_books_status_valid
               check (status in ('want_to_read', 'currently_reading', 'read')),

  current_page integer not null default 0
               constraint user_books_current_page_not_negative check (current_page >= 0),
  started_at   date,
  finished_at  date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- A book can be on only one of your shelves at a time.
  constraint user_books_one_entry_per_book unique (user_id, book_id),

  -- You can't finish a book before you started it.
  constraint user_books_dates_in_order
    check (finished_at is null or started_at is null or finished_at >= started_at)
);

-- Speeds up "show me my Currently Reading shelf".
-- (Lookups by user_id alone are already fast thanks to the unique rule above.)
create index user_books_user_status_idx on public.user_books (user_id, status);
create index user_books_book_id_idx     on public.user_books (book_id);

create trigger user_books_set_updated_at
  before update on public.user_books
  for each row execute function public.set_updated_at();


-- =====================================================================
-- SECTION 6. reviews — star ratings and written reviews
-- =====================================================================
-- One review per user per book. The written part is optional, so a
-- quick star rating on its own is allowed.

create table public.reviews (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid()
             references public.profiles (id) on delete cascade,
  book_id    bigint not null references public.books (id),
  rating     smallint not null
             constraint reviews_rating_range check (rating between 1 and 5),
  body       text
             constraint reviews_body_length check (char_length(body) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint reviews_one_per_user_per_book unique (user_id, book_id)
);

-- Speeds up "all reviews for this book" and "newest reviews first".
create index reviews_book_id_idx    on public.reviews (book_id);
create index reviews_created_at_idx on public.reviews (created_at desc);

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();


-- =====================================================================
-- SECTION 7. reading_goals — one goal per user per year
-- =====================================================================
-- There is no "books read" column on purpose. That number is counted
-- from user_books (status = 'read' and finished_at in that year), so it
-- can never disagree with the user's actual shelf.

create table public.reading_goals (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid()
               references public.profiles (id) on delete cascade,
  year         integer not null
               constraint reading_goals_year_range check (year between 2000 and 2100),
  target_books integer not null
               constraint reading_goals_target_range check (target_books between 1 and 1000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- Requirement: one reading goal per user per year.
  constraint reading_goals_one_per_user_per_year unique (user_id, year)
);

create trigger reading_goals_set_updated_at
  before update on public.reading_goals
  for each row execute function public.set_updated_at();


-- =====================================================================
-- SECTION 8. Table permissions (the "outer door")
-- =====================================================================
-- Supabase has two roles for website visitors:
--   anon          = not logged in
--   authenticated = logged in
--
-- Security works in two layers:
--   1. GRANT decides which ACTIONS a role may attempt on a table at all.
--   2. RLS policies (Section 9) decide which ROWS each person may touch.
--
-- We start by removing all access, then grant back only what's needed.
-- (The Supabase dashboard and service_role key are unaffected.)

revoke all on
  public.profiles, public.books, public.collections, public.collection_books,
  public.user_books, public.reviews, public.reading_goals
from anon, authenticated;

-- Everyone, logged in or not, can READ the public tables.
grant select on
  public.profiles, public.books, public.collections, public.collection_books, public.reviews
to anon, authenticated;

-- Logged-in users can edit only these profile columns. They can't change
-- their id or created_at, even on their own profile.
grant update (username, display_name, avatar_url, bio) on public.profiles to authenticated;

-- Logged-in users can attempt all four actions on their personal tables.
-- The RLS policies below then limit them to their OWN rows.
grant select, insert, update, delete on
  public.user_books, public.reviews, public.reading_goals
to authenticated;

-- Note: nobody gets insert/update/delete on books, collections or
-- collection_books. You manage those in the Supabase dashboard (admin-only).


-- =====================================================================
-- SECTION 9. Row Level Security (the "inner door")
-- =====================================================================
-- With RLS turned on, every row is HIDDEN and LOCKED by default. Each
-- policy below opens up one specific kind of access.
--
-- Reading a policy:
--   for select/insert/update/delete  which action it covers
--   to anon / authenticated          who it applies to
--   using (...)                      which EXISTING rows they may see/change/delete
--   with check (...)                 what NEW or CHANGED rows must look like
--
-- auth.uid() is the id of the logged-in user making the request.
-- Writing it as (select auth.uid()) is a Supabase-recommended speed-up:
-- the id is looked up once per query instead of once per row.

alter table public.profiles         enable row level security;
alter table public.books            enable row level security;
alter table public.collections      enable row level security;
alter table public.collection_books enable row level security;
alter table public.user_books       enable row level security;
alter table public.reviews          enable row level security;
alter table public.reading_goals    enable row level security;


-- ---------- profiles ----------
-- Anyone can see profiles (needed to show reviewer names).
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  to anon, authenticated
  using (true);

-- You can update only your own profile.
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using      ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No insert policy: profiles are created only by the sign-up trigger.
-- No delete policy: profiles are removed only when the account is deleted.


-- ---------- books, collections, collection_books (read-only catalog) ----------
create policy "Books are viewable by everyone"
  on public.books for select
  to anon, authenticated
  using (true);

create policy "Collections are viewable by everyone"
  on public.collections for select
  to anon, authenticated
  using (true);

create policy "Collection books are viewable by everyone"
  on public.collection_books for select
  to anon, authenticated
  using (true);


-- ---------- user_books (private: owner only) ----------
create policy "Users can view their own bookshelf"
  on public.user_books for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add books to their own bookshelf"
  on public.user_books for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- "using" = you can only pick your own rows to edit.
-- "with check" = after editing, the row must still belong to you, so you
-- can't hand an entry over to someone else.
create policy "Users can update their own bookshelf"
  on public.user_books for update
  to authenticated
  using      ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can remove books from their own bookshelf"
  on public.user_books for delete
  to authenticated
  using ((select auth.uid()) = user_id);


-- ---------- reviews (public to read, owner-only to write) ----------
create policy "Reviews are viewable by everyone"
  on public.reviews for select
  to anon, authenticated
  using (true);

create policy "Users can create their own reviews"
  on public.reviews for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own reviews"
  on public.reviews for update
  to authenticated
  using      ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own reviews"
  on public.reviews for delete
  to authenticated
  using ((select auth.uid()) = user_id);


-- ---------- reading_goals (private: owner only) ----------
create policy "Users can view their own reading goals"
  on public.reading_goals for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own reading goals"
  on public.reading_goals for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own reading goals"
  on public.reading_goals for update
  to authenticated
  using      ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own reading goals"
  on public.reading_goals for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- =====================================================================
-- End of migration
-- =====================================================================
