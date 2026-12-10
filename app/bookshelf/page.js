/*
  app/bookshelf/page.js — My Bookshelf (members only).
  RequireLogin checks on the server that someone is signed in; logged-out
  visitors are sent to /login and come back here afterwards.
*/
import { Suspense } from "react";
import ComingSoon from "@/components/ComingSoon";
import RequireLogin, { PageLoading } from "@/components/auth/RequireLogin";
import { ShelfIcon } from "@/components/icons";

export const metadata = { title: "My Bookshelf" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RequireLogin path="/bookshelf">
        <ComingSoon
          title="My Bookshelf"
          description="Organize your books into Want to Read, Currently Reading and Finished shelves."
          Icon={ShelfIcon}
        />
      </RequireLogin>
    </Suspense>
  );
}
