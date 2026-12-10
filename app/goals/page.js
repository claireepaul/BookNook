/*
  app/goals/page.js — Reading Goals (members only).
  RequireLogin checks on the server that someone is signed in; logged-out
  visitors are sent to /login and come back here afterwards.
*/
import { Suspense } from "react";
import ComingSoon from "@/components/ComingSoon";
import RequireLogin, { PageLoading } from "@/components/auth/RequireLogin";
import { TargetIcon } from "@/components/icons";

export const metadata = { title: "Reading Goals" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RequireLogin path="/goals">
        <ComingSoon
          title="Reading Goals"
          description="Set a yearly reading goal and track your progress book by book."
          Icon={TargetIcon}
        />
      </RequireLogin>
    </Suspense>
  );
}
