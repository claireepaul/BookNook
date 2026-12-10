/*
  components/auth/FormParts.js — small building blocks for the auth forms,
  so every field, message and button looks the same.
*/

/** A labeled text box with an optional hint and error message. */
export function FormField({ id, label, error, hint, children, ...inputProps }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-brown-900">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`w-full rounded-xl border bg-cream/60 px-4 py-2.5 text-brown-900 placeholder:text-brown-300 transition focus:bg-white focus:ring-2 focus:outline-none ${
          error
            ? "border-red-700/50 focus:border-red-700/60 focus:ring-red-700/15"
            : "border-linen focus:border-sage-500 focus:ring-sage-300/50"
        }`}
        {...inputProps}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-brown-500">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** A message box above the form: "error" (warm red) or "info" (sage). */
export function FormMessage({ tone = "error", children }) {
  if (!children) return null;
  const styles =
    tone === "error"
      ? "border-red-800/20 bg-red-50 text-red-900"
      : "border-sage-300 bg-sage-100 text-olive-900";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </p>
  );
}

/** The big olive button. Shows `pendingLabel` while the form is sending. */
export function SubmitButton({ pending, children, pendingLabel }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-full bg-olive-500 px-6 py-3 font-medium text-cream shadow-sm transition hover:bg-olive-700 disabled:cursor-wait disabled:opacity-75"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
