/*
  components/auth/RequireLogin.js — wrap members-only content in this.

    <Suspense fallback={<PageLoading />}>
      <RequireLogin path="/bookshelf">
        ...members-only content...
      </RequireLogin>
    </Suspense>

  It runs ON THE SERVER: if nobody is logged in, it sends the visitor to
  /login and the content inside is never sent to the browser. This is
  the real protection; the redirect in proxy.js is just a quick first pass.

  Later, when pages load personal data (shelves, goals), those database
  requests are ALSO protected by Row Level Security in Supabase: three
  layers in total.
*/
import { requireUser } from "@/lib/auth";

export default async function RequireLogin({ path, children }) {
  await requireUser(path);
  return children;
}

/** A gentle placeholder shown while we check who's logged in. */
export function PageLoading() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="mb-6 h-16 w-16 animate-pulse rounded-2xl bg-sage-100" />
      <div className="h-10 w-64 animate-pulse rounded-lg bg-parchment" />
      <div className="mt-4 h-5 w-80 max-w-full animate-pulse rounded bg-parchment" />
    </div>
  );
}
