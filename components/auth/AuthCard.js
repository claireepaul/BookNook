import { BookIcon } from "@/components/icons";

/**
 * The cozy card frame shared by the login, sign-up and account pages,
 * so they all look like part of BookNook.
 */
export default function AuthCard({ eyebrow, title, subtitle, children, footer }) {
  return (
    <section className="bg-gradient-to-b from-sage-100/70 via-cream to-cream px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl border border-linen bg-white/80 p-6 shadow-[0_18px_40px_-18px_rgb(61_42_28/0.35)] sm:p-9">
          <div className="mb-7 text-center">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-olive-500 text-cream shadow-sm">
              <BookIcon className="h-6 w-6" />
            </span>
            {eyebrow && (
              <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-sage-700 uppercase">
                {eyebrow}
              </p>
            )}
            <h1 className="font-serif text-3xl font-semibold text-brown-900 sm:text-4xl">
              {title}
            </h1>
            {subtitle && <p className="mt-3 leading-relaxed text-brown-700">{subtitle}</p>}
          </div>
          {children}
        </div>
        {footer && <div className="mt-6 text-center text-sm text-brown-700">{footer}</div>}
      </div>
    </section>
  );
}

/** A soft placeholder shown for a split second while a form loads. */
export function AuthCardSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-5" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i}>
          <div className="mb-2 h-4 w-24 rounded bg-linen/70" />
          <div className="h-11 rounded-xl bg-parchment" />
        </div>
      ))}
      <div className="h-11 rounded-full bg-sage-100" />
    </div>
  );
}
