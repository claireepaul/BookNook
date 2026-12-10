/*
  lib/validation.js — the rules for sign-up and login fields.

  Both the forms (for instant feedback while typing) and the Server
  Actions (the real check, since anyone could bypass a browser form)
  use these SAME rules, so they can never disagree.

  The username rule matches the database exactly:
    profiles.username must match ^[a-z0-9_]{3,30}$
  (see supabase/migrations/..._initial_schema.sql). If these ever
  differed, the database would reject a sign-up the form allowed.
*/

export const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/;
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;

// Supabase allows 6+ by default; we ask for 8+ to be a bit safer.
// 72 is the most Supabase Auth's password hashing can use.
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

/** Tidy a typed username the same way the database trigger does. */
export function normalizeUsername(value) {
  return String(value ?? "").trim().toLowerCase();
}

/** Each username rule, used for the live checklist on the sign-up form. */
export function usernameChecks(username) {
  return [
    {
      label: `${USERNAME_MIN}–${USERNAME_MAX} characters`,
      passed: username.length >= USERNAME_MIN && username.length <= USERNAME_MAX,
    },
    {
      label: "Only lowercase letters, numbers and underscores",
      passed: username.length > 0 && /^[a-z0-9_]+$/.test(username),
    },
  ];
}

function isEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Check the sign-up fields. Returns an object of messages, one per
 * problem field, e.g. { username: "..." }. Empty object = all good.
 */
export function validateSignup({ username, email, password }) {
  const errors = {};

  if (!USERNAME_PATTERN.test(username)) {
    errors.username = `Use ${USERNAME_MIN}–${USERNAME_MAX} lowercase letters, numbers or underscores.`;
  }
  if (!isEmail(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (password.length < PASSWORD_MIN) {
    errors.password = `Use at least ${PASSWORD_MIN} characters.`;
  } else if (password.length > PASSWORD_MAX) {
    errors.password = `Use no more than ${PASSWORD_MAX} characters.`;
  }

  return errors;
}

/** Check the login fields (just "is anything there?"). */
export function validateLogin({ email, password }) {
  const errors = {};
  if (!isEmail(email)) errors.email = "Enter the email you signed up with.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

// A stand-in address for "this site", used only to read `next` below.
// (".invalid" is a name reserved so it can never be a real website.)
const THIS_SITE = "http://booknook.invalid";

// "//evil.example" or "/\evil.example": browsers treat these as ANOTHER site.
function looksLikeAnotherSite(path) {
  return path.startsWith("//") || path.startsWith("/\\");
}

/**
 * Where to go after logging in. Only allows paths on THIS site
 * ("/bookshelf"), never another website ("https://evil.example" or
 * "//evil.example"), which stops a trick called an "open redirect".
 *
 * Checking the text alone isn't enough: browsers quietly tidy addresses
 * (they delete tab and newline characters, and resolve "." and ".."),
 * so "/<tab>/evil.example" or "/.//evil.example" would turn into
 * "//evil.example". So we let the URL parser tidy it the SAME way a
 * browser would, check the result stays on this site, and return only
 * the tidied path.
 */
export function safeNextPath(value, fallback = "/account") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || looksLikeAnotherSite(value)) return fallback;

  let url;
  try {
    url = new URL(value, THIS_SITE);
  } catch {
    return fallback;
  }
  if (url.origin !== THIS_SITE) return fallback;

  const path = url.pathname + url.search + url.hash;
  return looksLikeAnotherSite(path) ? fallback : path;
}
