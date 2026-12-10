/*
  components/goals/GoalForm.js — the "how many books?" form on /goals.

  Used both to CREATE a goal (no goal yet) and to UPDATE one (`current` is
  the existing number). It sends the number and the year to the saveGoal
  Server Action (app/goals/actions.js), which checks everything again on
  the server. The 12 / 24 / 50 buttons just fill in the box.

  "use client" is needed because the form reacts while saving and the
  suggestion buttons change the box.
*/
"use client";

import { useActionState, useState } from "react";
import { saveGoal } from "@/app/goals/actions";
import { FormField, FormMessage, SubmitButton } from "@/components/auth/FormParts";

const SUGGESTIONS = [12, 24, 50];

export default function GoalForm({ year, current, min, max }) {
  const [state, action, pending] = useActionState(saveGoal, {});
  const [target, setTarget] = useState(current ? String(current) : "");

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage tone={state.tone}>{state.message}</FormMessage>

      <input type="hidden" name="year" value={year} />

      <FormField
        id="target"
        name="target"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step="1"
        label={`Books to read in ${year}`}
        placeholder="e.g. 24"
        required
        value={target}
        onChange={(event) => setTarget(event.target.value)}
        error={state.errors?.target}
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-brown-500">Popular goals:</span>
        {SUGGESTIONS.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => setTarget(String(number))}
            aria-pressed={target === String(number)}
            className={`rounded-full border px-3.5 py-1 text-sm font-medium transition ${
              target === String(number)
                ? "border-olive-500 bg-sage-100 text-olive-700"
                : "border-linen bg-cream text-brown-700 hover:border-brown-300 hover:bg-parchment"
            }`}
          >
            {number}
          </button>
        ))}
      </div>

      <SubmitButton pending={pending} pendingLabel="Saving…">
        {current ? "Update my goal" : "Set my goal"}
      </SubmitButton>
    </form>
  );
}
