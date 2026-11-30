import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, FileSearch, Filter, Search, X } from "lucide-react";
import { db } from "@/lib/db";
import AutoFilterForm from "@/components/Admin/AutoFilterForm";
import { updatePrescriptionStatus } from "../actions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const STATUSES = ["PENDING", "APPROVED", "REJECTED", "NEEDS_CLARIFICATION"];
const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  NEEDS_CLARIFICATION: "bg-blue-50 text-blue-700",
};

function prescriptionsHref(filters, page = 1) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/admin/prescriptions?${params}` : "/admin/prescriptions";
}

export default async function PrescriptionsPage({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const status = STATUSES.includes(params.status) ? params.status : "";
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where = {};
  if (status) where.status = status;
  if (query) {
    const match = { contains: query, mode: "insensitive" };
    where.OR = [{ customerName: match }, { customerPhone: match }, { notes: match }];
  }

  const [totalPrescriptions, filteredCount, statusCounts, prescriptions] = await Promise.all([
    db.prescription.count(),
    db.prescription.count({ where }),
    db.prescription.groupBy({ by: ["status"], _count: { status: true } }),
    page > Math.floor(2147483647 / PAGE_SIZE) ? [] : db.prescription.findMany({
      where,
      select: {
        id: true,
        customerName: true,
        customerPhone: true,
        fileUrl: true,
        status: true,
        notes: true,
        reviewedBy: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ createdAt: sort === "oldest" ? "asc" : "desc" }, { id: "desc" }],
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
  ]);

  const pageCount = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const activeFilters = { q: query, status, sort: sort === "oldest" ? sort : "" };
  if (page > pageCount) redirect(prescriptionsHref(activeFilters, pageCount));
  const counts = Object.fromEntries(statusCounts.map(row => [row.status, row._count.status]));

  return <section>
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-3xl font-extrabold">Prescriptions</h1>
        <p className="mt-1 text-sm text-slate-500">Review uploaded prescriptions and record verification decisions.</p>
      </div>
      <p className="text-sm font-semibold text-slate-500">{totalPrescriptions.toLocaleString("en-IN")} total prescriptions</p>
    </div>

    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)]">
      <AutoFilterForm key={JSON.stringify(activeFilters)} action="/admin/prescriptions" className="border-b border-slate-200 bg-slate-50/60 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-700">
          <Filter size={16} className="text-[#7b2cbf]"/> Filter prescriptions
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(280px,1fr)_220px_180px_auto]">
          <label className="relative">
            <span className="sr-only">Search prescriptions</span>
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input name="q" defaultValue={query} placeholder="Search customer, phone or review notes"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100"/>
          </label>
          <label>
            <span className="sr-only">Prescription status</span>
            <select name="status" defaultValue={status} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7b2cbf]">
              <option value="">All statuses</option>
              {STATUSES.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")} ({counts[value] || 0})</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Sort prescriptions</span>
            <select name="sort" defaultValue={sort} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7b2cbf]">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <div className="flex justify-end">
            {(query || status || sort === "oldest") && <Link href="/admin/prescriptions" aria-label="Clear filters" title="Clear filters" className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100"><X size={17}/></Link>}
          </div>
        </div>
      </AutoFilterForm>

      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-xs text-slate-500">
        <span>Showing {prescriptions.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filteredCount)} of {filteredCount} matching prescriptions</span>
        {(query || status) && <span className="font-semibold text-[#7b2cbf]">Filters applied</span>}
      </div>

      {prescriptions.length ? <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              {["Uploaded", "Customer", "Prescription", "Status", "Review notes", "Reviewed by", "Action"].map(label =>
                <th key={label} className="px-5 py-3 font-bold">{label}</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {prescriptions.map(prescription => <tr key={prescription.id} className="align-top transition hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-5 py-4">
                <b>{prescription.createdAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</b>
                <p className="mt-1 text-xs text-slate-500">{prescription.createdAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
              </td>
              <td className="max-w-56 px-5 py-4">
                <b className="block truncate">{prescription.customerName || "Customer"}</b>
                <p className="mt-1 text-xs text-slate-500">{prescription.customerPhone || "No phone number"}</p>
              </td>
              <td className="px-5 py-4">
                <a href={prescription.fileUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 text-xs font-bold text-[#7b2cbf] hover:bg-violet-100">
                  View file <ExternalLink size={14}/>
                </a>
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[prescription.status]}`}>{prescription.status.replaceAll("_", " ")}</span>
              </td>
              <td className="max-w-72 px-5 py-4">
                <p className="line-clamp-3 text-xs leading-5 text-slate-600">{prescription.notes || "No review notes added"}</p>
              </td>
              <td className="max-w-48 px-5 py-4">
                <p className="truncate text-xs">{prescription.reviewedBy || "Not reviewed yet"}</p>
                {prescription.reviewedBy && <p className="mt-1 text-[11px] text-slate-400">Updated {prescription.updatedAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>}
              </td>
              <td className="px-5 py-4">
                <form action={updatePrescriptionStatus} className="grid min-w-72 gap-2">
                  <input type="hidden" name="id" value={prescription.id}/>
                  <select name="status" defaultValue={prescription.status} aria-label={`Status for ${prescription.customerName || "prescription"}`}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#7b2cbf]">
                    {STATUSES.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
                  </select>
                  <input name="notes" defaultValue={prescription.notes || ""} maxLength={2000} placeholder="Add review notes"
                    className="h-9 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-[#7b2cbf]"/>
                  <button type="submit" data-pending-label="Saving review..." className="h-9 rounded-lg bg-[#7b2cbf] px-3 text-xs font-bold text-white hover:bg-[#6922a5]">Save review</button>
                </form>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div> : <div className="p-16 text-center">
        <FileSearch size={36} className="mx-auto text-slate-300"/>
        <p className="mt-3 font-bold">{totalPrescriptions ? "No prescriptions match these filters" : "No prescriptions yet"}</p>
        <p className="mt-1 text-sm text-slate-500">{totalPrescriptions ? "Change or clear the filters to see more prescriptions." : "Customer uploads will appear here automatically."}</p>
        {totalPrescriptions > 0 && <Link href="/admin/prescriptions" className="mt-4 inline-flex rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-[#7b2cbf]">Clear filters</Link>}
      </div>}

      {pageCount > 1 && <nav aria-label="Prescription pages" className="flex items-center justify-end gap-3 border-t border-slate-100 px-5 py-4 text-sm">
        <Link aria-disabled={page === 1} tabIndex={page === 1 ? -1 : undefined} href={page === 1 ? "#" : prescriptionsHref(activeFilters, page - 1)}
          className={`rounded-lg border px-3 py-2 font-semibold ${page === 1 ? "pointer-events-none opacity-40" : "hover:bg-slate-50"}`}>Previous</Link>
        <span className="text-slate-500">Page <b className="text-slate-900">{page}</b> of {pageCount}</span>
        <Link aria-disabled={page === pageCount} tabIndex={page === pageCount ? -1 : undefined} href={page === pageCount ? "#" : prescriptionsHref(activeFilters, page + 1)}
          className={`rounded-lg border px-3 py-2 font-semibold ${page === pageCount ? "pointer-events-none opacity-40" : "hover:bg-slate-50"}`}>Next</Link>
      </nav>}
    </div>
  </section>;
}
