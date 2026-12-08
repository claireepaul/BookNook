import Link from "next/link";
import Logo from "@/components/Logo";
import { navLinks } from "@/lib/navigation";

/** Site footer, shown on every page (it's included in app/layout.js). */
export default function Footer() {
  return (
    <footer className="bg-brown-900 text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <Logo light />
          <p className="max-w-sm text-sm leading-relaxed text-cream/70">
            A cozy corner of the internet for finding your next favorite book,
            tracking what you read, and sharing it with fellow readers.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="mb-3 font-serif text-lg text-sage-300">Explore</h2>
          <ul className="grid grid-cols-2 gap-2 text-sm md:grid-cols-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-cream/80 hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-cream/60 sm:flex-row sm:px-6">
          <p>© BookNook · A cozy reading community</p>
          <p className="font-medium text-sage-300">Made for MIS325</p>
        </div>
      </div>
    </footer>
  );
}
