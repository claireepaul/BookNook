/*
  lib/site-url.js — which web addresses BookNook trusts as "itself".

  When someone signs up, we tell Supabase where the confirmation email's
  link should bring them back to (e.g. http://localhost:3000/auth/confirm).
  We could read that address from the incoming request, but request
  details can be faked, so we only use it if it's on OUR trusted list.
  Otherwise we fall back to the main trusted address.

  Trusted addresses:
    • http://localhost:3000, only while developing (npm run dev)
    • SITE_URL from the environment, e.g. https://booknook.vercel.app
      (set this in Vercel when deploying; not needed on your Mac)

  Supabase double-checks too: it only sends people to addresses on the
  Redirect URLs list in the dashboard.
*/
import { headers } from "next/headers";

const DEV_ORIGIN = "http://localhost:3000";

// "https://example.com/some/path" → "https://example.com" (or null if invalid)
function toOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

export function getTrustedOrigins() {
  const origins = [];
  const siteUrl = process.env.SITE_URL && toOrigin(process.env.SITE_URL);
  if (siteUrl) origins.push(siteUrl);
  if (process.env.NODE_ENV === "development") origins.push(DEV_ORIGIN);
  return origins;
}

/**
 * The address to build links with: the one the visitor is using if it's
 * trusted, otherwise the main trusted address. Returns null if no
 * trusted address is configured at all.
 */
export async function getTrustedOrigin() {
  const trusted = getTrustedOrigins();
  const requestHeaders = await headers();

  // Browsers send "Origin" with form submissions; fall back to the Host header.
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const requestOrigin =
    toOrigin(requestHeaders.get("origin")) ?? (host ? toOrigin(`${protocol}://${host}`) : null);

  if (requestOrigin && trusted.includes(requestOrigin)) return requestOrigin;
  return trusted[0] ?? null;
}
