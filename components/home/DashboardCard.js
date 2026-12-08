/** Shared card frame for the homepage dashboard, so all cards match. */
export default function DashboardCard({ title, children, className = "" }) {
  return (
    <article
      className={`rounded-2xl border border-linen bg-white/70 p-5 shadow-[0_8px_24px_-12px_rgb(61_42_28/0.25)] sm:p-6 ${className}`}
    >
      <h3 className="mb-4 text-xs font-semibold tracking-[0.18em] text-sage-700 uppercase">
        {title}
      </h3>
      {children}
    </article>
  );
}
