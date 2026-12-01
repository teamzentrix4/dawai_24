import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import ContentEntryEditor from "@/components/Admin/ContentEntryEditor";
import { contentTypeLabel } from "@/lib/adminContent";
import { updateCmsEntry } from "../../../actions";
import SafeImage from "@/components/Common/SafeImage";

export const dynamic = "force-dynamic";

export default async function ContentDetails({ params }) {
  const { id } = await params;
  const entry = await db.cmsEntry.findUnique({ where: { id } });
  if (!entry) notFound();

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/content" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to banners & content</Link>
    <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">{contentTypeLabel(entry.type)}</p><h1 className="mt-1 text-3xl font-extrabold">{entry.title}</h1><p className="mt-1 text-sm text-slate-500">Created {entry.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>{entry.linkUrl && <Link href={entry.linkUrl} target="_blank" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold hover:bg-slate-50"><ExternalLink size={16}/> Open destination</Link>}</div>
    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="mb-5 text-lg font-extrabold">Edit content</h2><ContentEntryEditor action={updateCmsEntry} entry={entry}/></div>
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Entry details</h2><dl className="mt-4 space-y-4 text-sm"><Detail label="Status" value={entry.active ? "Published" : "Draft"}/><Detail label="Type" value={contentTypeLabel(entry.type)}/><Detail label="Slug" value={entry.slug || "Not required"}/><Detail label="Last updated" value={entry.updatedAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}/></dl>{entry.imageUrl && <span className="mt-5 block aspect-video w-full overflow-hidden rounded-xl border bg-slate-50"><SafeImage src={entry.imageUrl} alt="" className="size-full object-contain"/></span>}</aside>
    </div>
  </section>;
}

function Detail({ label, value }) { return <div><dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 break-words font-bold text-slate-700">{value}</dd></div>; }
