import Link from "next/link";

/**
 * Placeholder used by sections we haven't built yet.
 * Each future stage will replace one of these with the real page.
 */
export default function ComingSoon({ title, description, Icon }) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-sage-100 text-olive-700">
        <Icon className="h-8 w-8" />
      </span>
      <h1 className="font-serif text-4xl font-semibold text-brown-900 sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-brown-700">{description}</p>
      <p className="mt-6 rounded-full bg-parchment px-4 py-1.5 text-sm text-brown-500">
        This section is coming in a later stage ✦
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-olive-500 px-6 py-2.5 font-medium text-cream transition hover:bg-olive-700"
      >
        Back to Home
      </Link>
    </section>
  );
}
