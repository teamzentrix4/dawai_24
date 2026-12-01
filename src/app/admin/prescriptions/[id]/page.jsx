import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, FileText, Phone, UserRound } from "lucide-react";
import { db } from "@/lib/db";
import { updatePrescriptionStatus } from "../../actions";

export const dynamic = "force-dynamic";

const STATUSES = ["PENDING", "APPROVED", "REJECTED", "NEEDS_CLARIFICATION"];
const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  NEEDS_CLARIFICATION: "bg-blue-50 text-blue-700",
};

export default async function PrescriptionDetails({ params }) {
  const { id } = await params;
  const prescription = await db.prescription.findUnique({
    where: { id },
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
  });
  if (!prescription) notFound();

  const isImage = prescription.fileUrl.startsWith("data:image/");

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/prescriptions" className="inline-flex rounded-lg text-sm font-bold text-[#7b2cbf] hover:underline">
      Back to prescriptions
    </Link>

    <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Prescription review</p>
        <h1 className="mt-1 text-3xl font-extrabold">{prescription.customerName || "Customer prescription"}</h1>
        <p className="mt-1 text-sm text-slate-500">Uploaded {prescription.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
      </div>
      <span className={`w-fit rounded-full px-3 py-1.5 text-sm font-bold ${statusStyles[prescription.status]}`}>
        {prescription.status.replaceAll("_", " ")}
      </span>
    </div>

    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-extrabold">Customer details</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-[#7b2cbf]"><UserRound size={19}/></span>
              <div><p className="text-xs text-slate-500">Customer name</p><b className="text-sm">{prescription.customerName || "Not provided"}</b></div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-[#7b2cbf]"><Phone size={19}/></span>
              <div><p className="text-xs text-slate-500">Phone number</p><b className="text-sm">{prescription.customerPhone || "Not provided"}</b></div>
            </div>
          </div>
        </article>

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-lg font-extrabold">Uploaded prescription</h2>
              <p className="mt-0.5 text-sm text-slate-500">Open the original file for verification.</p>
            </div>
            <a href={prescription.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-50 px-4 text-sm font-bold text-[#7b2cbf] hover:bg-violet-100">
              <FileText size={17}/> Open file
            </a>
          </div>
          {isImage ? <div className="grid min-h-80 place-items-center bg-slate-50 p-5">
            <img src={prescription.fileUrl} alt="Uploaded prescription" className="max-h-[680px] max-w-full rounded-xl object-contain shadow-sm"/>
          </div> : <div className="grid min-h-64 place-items-center bg-slate-50 p-8 text-center">
            <div><FileText size={40} className="mx-auto text-slate-300"/><p className="mt-3 font-bold">Prescription document</p><p className="mt-1 text-sm text-slate-500">Use Open file to view this document.</p></div>
          </div>}
        </article>
      </div>

      <aside className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.03)]">
        <h2 className="text-lg font-extrabold">Review prescription</h2>
        <p className="mt-1 text-sm text-slate-500">Record the verification decision and notes.</p>
        <form action={updatePrescriptionStatus} className="mt-5 space-y-4">
          <input type="hidden" name="id" value={prescription.id}/>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">Review status</span>
            <span className="relative block">
              <select name="status" defaultValue={prescription.status} className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-10 text-sm outline-none focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100">
                {STATUSES.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
              </select>
              <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">Review notes</span>
            <textarea name="notes" defaultValue={prescription.notes || ""} maxLength={2000} rows={7} placeholder="Add verification notes for this prescription"
              className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100"/>
          </label>
          <button type="submit" data-pending-label="Saving review..." className="h-11 w-full rounded-xl bg-[#7b2cbf] px-4 text-sm font-bold text-white hover:bg-[#6922a5]">
            Save review
          </button>
        </form>
        <div className="mt-5 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-500">Reviewed by</p>
          <p className="mt-1 font-semibold">{prescription.reviewedBy || "Not reviewed yet"}</p>
          {prescription.reviewedBy && <p className="mt-1 text-xs text-slate-400">Last updated {prescription.updatedAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>}
        </div>
      </aside>
    </div>
  </section>;
}
