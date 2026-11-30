export default function AdminLoading() {
  return <div role="status" className="space-y-5">
    <span className="sr-only">Loading dashboard content…</span>
    <div aria-hidden="true" className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
    <div aria-hidden="true" className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
  </div>;
}
