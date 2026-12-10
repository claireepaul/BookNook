/*
  components/Navbar.js — the top navigation bar.

  "use client" is needed because this component responds to the visitor:
  it remembers whether the mobile menu is open (useState) and highlights
  the page you're on (usePathname). The sign-in / account area is a
  separate server component (components/NavAuth.js).
*/
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import { MenuIcon, CloseIcon } from "@/components/icons";
import { navLinks } from "@/lib/navigation";

/*
  authBar and authMenu are the sign-in / account buttons. They're built on
  the SERVER (they need to check the login cookie) and handed to this
  client component as ready-made pieces, a common Next.js pattern.
*/
export default function Navbar({ authBar, authMenu }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-linen bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo />

        {/* Desktop links: hidden on small screens (`hidden`), shown from `md` up */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <NavLink link={link} active={pathname === link.href} />
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {/* Sign in / account buttons (components/NavAuth.js), passed in from app/layout.js */}
          {authBar}

          {/* Mobile menu button: only shown below `md` */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-full p-2 text-brown-900 hover:bg-parchment md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      {menuOpen && (
        <ul className="space-y-1 border-t border-linen px-4 pb-4 pt-2 md:hidden">
          {navLinks.map((link) => (
            <li key={link.href}>
              <NavLink
                link={link}
                active={pathname === link.href}
                onClick={() => setMenuOpen(false)}
                block
              />
            </li>
          ))}
          {/* Clicking any sign-in / account button also closes the menu. */}
          <li className="mt-2 border-t border-linen pt-3" onClick={() => setMenuOpen(false)}>
            {authMenu}
          </li>
        </ul>
      )}
    </header>
  );
}

function NavLink({ link, active, onClick, block = false }) {
  return (
    <Link
      href={link.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        block ? "block" : ""
      } ${
        active
          ? "bg-sage-100 text-olive-700"
          : "text-brown-700 hover:bg-parchment hover:text-brown-900"
      }`}
    >
      {link.label}
    </Link>
  );
}
