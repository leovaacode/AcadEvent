export default function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-2xl border border-border bg-white"
    >
      <div className="aspect-video bg-primary-soft" />

      <div className="space-y-4 p-5">
        <div className="h-3 w-28 rounded bg-slate-200" />
        <div className="h-6 w-4/5 rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />

        <div className="space-y-3 py-3">
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-200" />
        </div>

        <div className="h-1.5 w-full rounded-full bg-primary-soft" />
        <div className="h-11 w-full rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}