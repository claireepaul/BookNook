/*
  lib/navigation.js — the list of main sections.

  The navbar and footer both read from this list, so adding or renaming
  a section only has to happen here.
*/
export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/bookshelf", label: "My Bookshelf" },
  { href: "/goals", label: "Reading Goals" },
  { href: "/community", label: "Community" },
];

/*
  Members-only pages. Logged-out visitors are sent to /login.
  proxy.js uses this list for a quick redirect, and each of these pages
  ALSO checks on the server (requireUser in lib/auth.js), which is the
  check that actually protects them.
*/
export const protectedPaths = ["/bookshelf", "/goals", "/account"];

// True for "/account" and anything under it, like "/account/settings".
export function isProtectedPath(pathname) {
  return protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );
}
