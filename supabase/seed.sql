-- =====================================================================
-- BookNook — seed data (starter content)
-- =====================================================================
--
-- What this file adds (copied from data/sampleBooks.js):
--   * 18 books            into public.books
--   * 3 collections       into public.collections
--   * 18 shelf placements into public.collection_books (6 per collection,
--                         in the same left-to-right order as the homepage)
--
-- It does NOT add users, bookshelves, reviews or reading goals. Those
-- belong to real accounts and will be created through the app.
--
-- Requires: supabase/migrations/20261208215329_initial_schema.sql
--
-- Safe to run more than once: nothing is ever duplicated. Instead,
-- existing books, collections and shelf placements are corrected to
-- match this file. Step 4 then confirms every placement is exactly
-- right before anything is saved.
--
-- STATUS: Successfully executed and verified in Supabase on December 8, 2026.
-- =====================================================================


-- "begin" ... "commit" makes this whole file one transaction:
-- either EVERYTHING below is saved, or (if any step fails) NOTHING is.
-- That also means the "unique position" rule on collection_books is
-- checked once, at the end, as the migration intended.
begin;


-- =====================================================================
-- STEP 1. Books
-- =====================================================================
-- We don't provide an "id": the database numbers books on its own.
-- That's why later steps find books by ISBN instead of by number.
--
-- If a book with this ISBN is already in the catalog (for example, the
-- seed is being run a second time), "do update" corrects its title,
-- author, genre and color to match this file instead of adding a
-- duplicate. ("excluded" means "the row we just tried to insert".)
-- Other columns, such as description or page_count added later in
-- the dashboard, are left untouched.

insert into public.books (title, author, isbn, genre, color)
values
  ('The Night Circus',                     'Erin Morgenstern',        '9780385534635', 'Fantasy',         '#2f2f3a'),
  ('Pride and Prejudice',                  'Jane Austen',             '9780141439518', 'Classic',         '#7a4b3a'),
  ('The Hobbit',                           'J.R.R. Tolkien',          '9780547928227', 'Fantasy',         '#4f5a2e'),
  ('Circe',                                'Madeline Miller',         '9780316556347', 'Mythology',       '#a36b2a'),
  ('The Midnight Library',                 'Matt Haig',               '9780525559474', 'Fiction',         '#22344a'),
  ('Educated',                             'Tara Westover',           '9780399590504', 'Memoir',          '#8a7a5c'),
  ('Project Hail Mary',                    'Andy Weir',               '9780593135204', 'Science Fiction', '#c08a2e'),
  ('The Great Gatsby',                     'F. Scott Fitzgerald',     '9780743273565', 'Classic',         '#1f3550'),
  ('Jane Eyre',                            'Charlotte Brontë',        '9780141441146', 'Classic',         '#5a3a4a'),
  ('Where the Crawdads Sing',              'Delia Owens',             '9780735219090', 'Fiction',         '#4a6a5a'),
  ('Lessons in Chemistry',                 'Bonnie Garmus',           '9780385547345', 'Fiction',         '#b5463a'),
  ('The Seven Husbands of Evelyn Hugo',    'Taylor Jenkins Reid',     '9781501161933', 'Fiction',         '#1d4a4a'),
  ('Little Women',                         'Louisa May Alcott',       '9780147514011', 'Classic',         '#9a5a6a'),
  ('The Secret Garden',                    'Frances Hodgson Burnett', '9780064401883', 'Classic',         '#5d7a45'),
  ('Klara and the Sun',                    'Kazuo Ishiguro',          '9780571364879', 'Science Fiction', '#c9a24a'),
  ('Tomorrow, and Tomorrow, and Tomorrow', 'Gabrielle Zevin',         '9780593321201', 'Fiction',         '#3a5a8a'),
  ('Remarkably Bright Creatures',          'Shelby Van Pelt',         '9780063204157', 'Fiction',         '#2a5a6a'),
  ('Anne of Green Gables',                 'L.M. Montgomery',         '9780141321592', 'Classic',         '#6a8a4a')
on conflict (isbn) do update
  set title  = excluded.title,
      author = excluded.author,
      genre  = excluded.genre,
      color  = excluded.color;


-- =====================================================================
-- STEP 2. Collections (the homepage shelves)
-- =====================================================================
-- sort_order controls top-to-bottom order in the bookcase:
-- 1 = top shelf.
--
-- If a collection with this slug already exists, "do update" corrects
-- its name and sort_order to match this file. Its description (if one
-- was added later) is left untouched.

insert into public.collections (slug, name, sort_order)
values
  ('staff-picks',   'Staff Picks',   1),
  ('cozy-classics', 'Cozy Classics', 2),
  ('new-favorites', 'New Favorites', 3)
on conflict (slug) do update
  set name       = excluded.name,
      sort_order = excluded.sort_order;


-- =====================================================================
-- STEP 3. Put books on the shelves (collection_books)
-- =====================================================================
-- Each line says: "on THIS shelf (slug), THIS book (ISBN) goes in
-- THIS position (1 = leftmost)."
--
-- 3a. Write the expected placements into a temporary table.
--     Step 4 checks against this SAME list, so the placements are
--     written only once. "on commit drop" deletes the temporary table
--     automatically when the transaction ends; it is never saved.

create temporary table seed_placements (
  collection_slug text    not null,
  isbn            text    not null,
  position        integer not null
) on commit drop;

insert into seed_placements (collection_slug, isbn, position)
values
    -- Staff Picks (top shelf)
    ('staff-picks',   '9780385534635', 1),  -- The Night Circus
    ('staff-picks',   '9780316556347', 2),  -- Circe
    ('staff-picks',   '9780593135204', 3),  -- Project Hail Mary
    ('staff-picks',   '9781501161933', 4),  -- The Seven Husbands of Evelyn Hugo
    ('staff-picks',   '9780525559474', 5),  -- The Midnight Library
    ('staff-picks',   '9780385547345', 6),  -- Lessons in Chemistry

    -- Cozy Classics (middle shelf)
    ('cozy-classics', '9780141439518', 1),  -- Pride and Prejudice
    ('cozy-classics', '9780147514011', 2),  -- Little Women
    ('cozy-classics', '9780064401883', 3),  -- The Secret Garden
    ('cozy-classics', '9780141441146', 4),  -- Jane Eyre
    ('cozy-classics', '9780141321592', 5),  -- Anne of Green Gables
    ('cozy-classics', '9780743273565', 6),  -- The Great Gatsby

    -- New Favorites (bottom shelf)
    ('new-favorites', '9780593321201', 1),  -- Tomorrow, and Tomorrow, and Tomorrow
    ('new-favorites', '9780735219090', 2),  -- Where the Crawdads Sing
    ('new-favorites', '9780547928227', 3),  -- The Hobbit
    ('new-favorites', '9780571364879', 4),  -- Klara and the Sun
    ('new-favorites', '9780063204157', 5),  -- Remarkably Bright Creatures
    ('new-favorites', '9780399590504', 6);  -- Educated

-- 3b. Copy them into collection_books.
--     The "join"s look up the real id numbers the database assigned,
--     matching collections by slug and books by ISBN.
--
--     If a book is ALREADY on that shelf (for example, the seed is being
--     run a second time), "do update" moves it to the position listed
--     above instead of leaving an old or incorrect position in place.
--     ("excluded" means "the row we just tried to insert".)
--
--     Moving books around can briefly put two books in the same slot.
--     That's allowed because the migration's unique-position rule is
--     only checked at "commit", after every book has been moved.

insert into public.collection_books (collection_id, book_id, position)
select c.id, b.id, sp.position
from seed_placements sp
join public.collections c on c.slug = sp.collection_slug
join public.books       b on b.isbn = sp.isbn
on conflict (collection_id, book_id) do update
  set position = excluded.position;


-- =====================================================================
-- STEP 4. Safety check before saving
-- =====================================================================
-- If an ISBN or slug above had a typo, the "join" in Step 3 would
-- quietly skip that line. This block checks what's actually in the
-- database and stops with an error if ANYTHING is off. The error
-- cancels the whole transaction, so nothing half-finished is saved.
--
-- It checks:
--   (a) the expected list itself has all 18 placements
--   (b) all 18 books and 3 collections exist
--   (c) every expected placement exists AT ITS EXACT POSITION
--   (d) no unexpected extra books are on these three shelves
-- Errors name the exact shelf and book, so problems are easy to find.
--
-- ("do $$ ... $$" runs a small one-off program inside the database.)

do $$
declare
  expected_placements integer;
  seeded_books        integer;
  seeded_shelves      integer;
  wrong_placements    text;
  extra_placements    text;
begin
  -- (a) The list in Step 3a should have exactly 18 lines.
  select count(*) into expected_placements from seed_placements;

  if expected_placements <> 18 then
    raise exception 'Seed check failed: Step 3 lists % placements, expected 18', expected_placements;
  end if;

  -- (b) All seeded books and collections exist.
  select count(*) into seeded_books
    from public.books
   where isbn in (
     '9780385534635', '9780141439518', '9780547928227', '9780316556347',
     '9780525559474', '9780399590504', '9780593135204', '9780743273565',
     '9780141441146', '9780735219090', '9780385547345', '9781501161933',
     '9780147514011', '9780064401883', '9780571364879', '9780593321201',
     '9780063204157', '9780141321592'
   );

  select count(*) into seeded_shelves
    from public.collections
   where slug in ('staff-picks', 'cozy-classics', 'new-favorites');

  if seeded_books <> 18 then
    raise exception 'Seed check failed: expected 18 books, found %', seeded_books;
  end if;

  if seeded_shelves <> 3 then
    raise exception 'Seed check failed: expected 3 collections, found %', seeded_shelves;
  end if;

  -- (c) Every expected placement exists at its exact position.
  --     "left join" keeps a line even when no matching row is found,
  --     so a missing placement shows up with a blank (null) position.
  --     "is distinct from" treats "missing" as a mismatch too.
  --     string_agg(...) gathers every problem into one readable message.
  select string_agg(
           format('%s / %s: expected position %s, found %s',
                  sp.collection_slug, sp.isbn, sp.position,
                  coalesce(cb.position::text, 'nothing (missing)')),
           '; ' order by sp.collection_slug, sp.position)
    into wrong_placements
    from seed_placements sp
    left join public.collections      c  on c.slug  = sp.collection_slug
    left join public.books            b  on b.isbn  = sp.isbn
    left join public.collection_books cb on cb.collection_id = c.id
                                        and cb.book_id       = b.id
   where cb.position is distinct from sp.position;

  if wrong_placements is not null then
    raise exception 'Seed check failed: wrong or missing placements: %', wrong_placements;
  end if;

  -- (d) No extra books on these three shelves that aren't in the list.
  select string_agg(
           format('%s / %s at position %s', c.slug, b.isbn, cb.position),
           '; ' order by c.slug, cb.position)
    into extra_placements
    from public.collection_books cb
    join public.collections c on c.id = cb.collection_id
    join public.books       b on b.id = cb.book_id
   where c.slug in (select collection_slug from seed_placements)
     and not exists (
           select 1
             from seed_placements sp
            where sp.collection_slug = c.slug
              and sp.isbn            = b.isbn
         );

  if extra_placements is not null then
    raise exception 'Seed check failed: unexpected books on seeded shelves: %', extra_placements;
  end if;

  raise notice 'Seed check passed: 18 books, 3 collections, all 18 placements at their correct positions.';
end;
$$;


commit;

-- =====================================================================
-- End of seed
-- =====================================================================
