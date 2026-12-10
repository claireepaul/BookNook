/*
  components/auth/LoginForm.js — the sign-in form.
  The real work happens on the server in app/auth/actions.js → login().

  `next` is where to go after signing in (e.g. back to /bookshelf if
  that's what you were trying to open). It's sent along as a hidden field
  and checked on the server so it can only point inside BookNook.
*/
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "@/app/auth/actions";
import { FormField, FormMessage, SubmitButton } from "@/components/auth/FormParts";

export default function LoginForm({ next, notice }) {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form action={action} className="space-y-5" noValidate>
      {/* A message from the URL (e.g. an expired email link), until they try again. */}
      {!state.message && notice && <FormMessage tone={notice.tone}>{notice.text}</FormMessage>}
      <FormMessage>{state.message}</FormMessage>

      <input type="hidden" name="next" value={next} />

      <FormField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />

      <FormField
        id="password"
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        required
        error={state.errors?.password}
      />

      <SubmitButton pending={pending} pendingLabel="Signing in…">
        Sign in
      </SubmitButton>

      <p className="text-center text-sm text-brown-700">
        New to BookNook?{" "}
        <Link href="/signup" className="font-medium text-olive-700 underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
