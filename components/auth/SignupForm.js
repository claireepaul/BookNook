/*
  components/auth/SignupForm.js — the sign-up form.

  "use client" because it reacts while you type (the username checklist)
  and shows a "Creating account…" state. The actual sign-up happens on
  the server in app/auth/actions.js → signup().

  useActionState(signup, initialState) connects the form to the action:
    • state   = whatever signup() returned last (errors, messages…)
    • action  = what the <form> submits to
    • pending = true while the server is working
*/
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signup } from "@/app/auth/actions";
import { FormField, FormMessage, SubmitButton } from "@/components/auth/FormParts";
import { PASSWORD_MAX, PASSWORD_MIN, USERNAME_MAX, usernameChecks } from "@/lib/validation";

export default function SignupForm() {
  const [state, action, pending] = useActionState(signup, {});
  const [username, setUsername] = useState("");

  // Success: Supabase sent the confirmation email.
  if (state.checkEmail) {
    return (
      <div className="space-y-4 text-center">
        <FormMessage tone="info">
          We sent a confirmation link to <strong>{state.values.email}</strong>.
        </FormMessage>
        <p className="leading-relaxed text-brown-700">
          Open it to finish creating your account. It works in any browser
          or device, and logs you in wherever you open it.
        </p>
        <p className="text-sm text-brown-500">
          No email after a few minutes? Check your spam folder.
        </p>
      </div>
    );
  }

  const checks = usernameChecks(username);

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage>{state.message}</FormMessage>

      <FormField
        id="username"
        name="username"
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={USERNAME_MAX}
        placeholder="e.g. claire_reads"
        required
        // Lowercase as you type, matching the database rule.
        value={username}
        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
        error={state.errors?.username}
      >
        <ul className="mt-2 space-y-1 text-sm" aria-label="Username rules">
          {checks.map((check) => (
            <li
              key={check.label}
              className={`flex items-center gap-2 ${check.passed ? "text-olive-700" : "text-brown-500"}`}
            >
              <span aria-hidden="true">{check.passed ? "✓" : "○"}</span>
              {check.label}
              <span className="sr-only">{check.passed ? "(done)" : "(not yet)"}</span>
            </li>
          ))}
        </ul>
      </FormField>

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
        autoComplete="new-password"
        minLength={PASSWORD_MIN}
        maxLength={PASSWORD_MAX}
        required
        hint={`At least ${PASSWORD_MIN} characters.`}
        error={state.errors?.password}
      />

      <SubmitButton pending={pending} pendingLabel="Creating your account…">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-brown-700">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-olive-700 underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
