export default function StatCard({
  label,
  value,
  description,
  icon: Icon,
}) {
  return (
    <article className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-muted">
          {label}
        </span>

        <div className="rounded-xl bg-primary-soft p-3 text-primary">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-forest">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-muted">
          {description}
        </p>
      )}
    </article>
  );
}