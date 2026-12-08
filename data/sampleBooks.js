/*
  data/sampleBooks.js — temporary sample data.

  This file stands in for our future Supabase database. Each array below is
  shaped like a database table would be, so moving to Supabase later mostly
  means creating these tables and changing lib/books.js, not the components.

  Do not import this file directly in pages or components.
  Always go through the functions in lib/books.js instead.
*/

// Future "books" table.
// `isbn` is used to look up a real cover image from Open Library.
// `color` is used to draw a fallback cover if the image can't load.
export const books = [
  { id: 1, title: "The Night Circus", author: "Erin Morgenstern", isbn: "9780385534635", genre: "Fantasy", color: "#2f2f3a" },
  { id: 2, title: "Pride and Prejudice", author: "Jane Austen", isbn: "9780141439518", genre: "Classic", color: "#7a4b3a" },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", isbn: "9780547928227", genre: "Fantasy", color: "#4f5a2e" },
  { id: 4, title: "Circe", author: "Madeline Miller", isbn: "9780316556347", genre: "Mythology", color: "#a36b2a" },
  { id: 5, title: "The Midnight Library", author: "Matt Haig", isbn: "9780525559474", genre: "Fiction", color: "#22344a" },
  { id: 6, title: "Educated", author: "Tara Westover", isbn: "9780399590504", genre: "Memoir", color: "#8a7a5c" },
  { id: 7, title: "Project Hail Mary", author: "Andy Weir", isbn: "9780593135204", genre: "Science Fiction", color: "#c08a2e" },
  { id: 8, title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "9780743273565", genre: "Classic", color: "#1f3550" },
  { id: 9, title: "Jane Eyre", author: "Charlotte Brontë", isbn: "9780141441146", genre: "Classic", color: "#5a3a4a" },
  { id: 10, title: "Where the Crawdads Sing", author: "Delia Owens", isbn: "9780735219090", genre: "Fiction", color: "#4a6a5a" },
  { id: 11, title: "Lessons in Chemistry", author: "Bonnie Garmus", isbn: "9780385547345", genre: "Fiction", color: "#b5463a" },
  { id: 12, title: "The Seven Husbands of Evelyn Hugo", author: "Taylor Jenkins Reid", isbn: "9781501161933", genre: "Fiction", color: "#1d4a4a" },
  { id: 13, title: "Little Women", author: "Louisa May Alcott", isbn: "9780147514011", genre: "Classic", color: "#9a5a6a" },
  { id: 14, title: "The Secret Garden", author: "Frances Hodgson Burnett", isbn: "9780064401883", genre: "Classic", color: "#5d7a45" },
  { id: 15, title: "Klara and the Sun", author: "Kazuo Ishiguro", isbn: "9780571364879", genre: "Science Fiction", color: "#c9a24a" },
  { id: 16, title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", isbn: "9780593321201", genre: "Fiction", color: "#3a5a8a" },
  { id: 17, title: "Remarkably Bright Creatures", author: "Shelby Van Pelt", isbn: "9780063204157", genre: "Fiction", color: "#2a5a6a" },
  { id: 18, title: "Anne of Green Gables", author: "L.M. Montgomery", isbn: "9780141321592", genre: "Classic", color: "#6a8a4a" },
];

// Future "shelves" table. Each shelf lists the ids of the books on it.
export const shelves = [
  { id: "staff-picks", name: "Staff Picks", bookIds: [1, 4, 7, 12, 5, 11] },
  { id: "cozy-classics", name: "Cozy Classics", bookIds: [2, 13, 14, 9, 18, 8] },
  { id: "new-favorites", name: "New Favorites", bookIds: [16, 10, 3, 15, 17, 6] },
];

// Future "reading_progress" table (one row per user and book).
export const currentlyReading = {
  bookId: 4,
  currentPage: 212,
  totalPages: 393,
};

// Future "reading_goals" table (one row per user and year).
export const readingGoal = {
  year: 2026,
  targetBooks: 24,
  booksRead: 17,
};

// Future "reviews" table.
export const reviews = [
  {
    id: 1,
    bookId: 7,
    reviewer: "Maya R.",
    rating: 5,
    text: "Funny, clever and surprisingly moving. I stayed up way too late finishing this one.",
  },
  {
    id: 2,
    bookId: 2,
    reviewer: "Jordan T.",
    rating: 4,
    text: "My third reread and it still feels fresh. Elizabeth Bennet is the best.",
  },
  {
    id: 3,
    bookId: 1,
    reviewer: "Priya S.",
    rating: 5,
    text: "Reads like a dream. The perfect book for a rainy weekend with tea.",
  },
];
