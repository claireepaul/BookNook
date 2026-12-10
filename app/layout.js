/*
  app/layout.js — the "shell" around every page.

  Anything here (fonts, navbar, footer) appears on every page of the site.
  Each page's own content is passed in as `children`.
*/
import { Playfair_Display, Inter } from "next/font/google";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import NavAuth, { NavAuthPlaceholder } from "@/components/NavAuth";
import Footer from "@/components/Footer";
import "./globals.css";

// next/font downloads these fonts at build time and serves them from our own
// site: no layout jumping while loading, and no requests to Google from visitors.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Shown in the browser tab and in search results.
export const metadata = {
  title: {
    default: "BookNook — Your cozy corner for books",
    template: "%s · BookNook", // e.g. "Discover · BookNook"
  },
  description:
    "BookNook is a social book discovery and reading platform. Build your virtual bookshelf, set reading goals, and share reviews.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        {/*
          NavAuth checks who's logged in, so it's different for each visitor.
          <Suspense> lets everything else on the page load instantly (and
          stay cached) while that small part is filled in.
        */}
        <Navbar
          authBar={
            <Suspense fallback={<NavAuthPlaceholder />}>
              <NavAuth variant="bar" />
            </Suspense>
          }
          authMenu={
            <Suspense fallback={null}>
              <NavAuth variant="menu" />
            </Suspense>
          }
        />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
