import Link from "next/link";
import { FileText, Image, Monitor, Plus } from "lucide-react";
import { db } from "@/lib/db";
import PageHeader from "@/components/Admin/PageHeader";
import ClickableTableRow from "@/components/Admin/ClickableTableRow";
import { DeleteButton } from "@/components/Admin/FormControls";
import { bannerPlacement, contentTypeLabel } from "@/lib/adminContent";
import SafeImage from "@/components/Common/SafeImage";
import { deleteBanner, deleteCmsEntry, toggleBanner, toggleCmsEntry } from "../actions";

export const dynamic = "force-dynamic";

export default async function Content() {
  const [banners, entries] = await Promise.all([
    db.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }] }),
    db.cmsEntry.findMany({ orderBy: [{ type: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }] }),
  ]);
  const publishedContent = entries.filter(item => item.active).length;
  const publishedBanners = banners.filter(item => item.active).length;

  return <section className="space-y-6">
    <PageHeader title="Banners & Content" description="Create, publish and manage every customer-facing website section."/>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Summary icon={FileText} label="Website content" value={entries.length} tone="violet"/>
      <Summary icon={Monitor} label="Published content" value={publishedContent} tone="emerald"/>
      <Summary icon={Image} label="Promotional banners" value={banners.length} tone="blue"/>
      <Summary icon={Monitor} label="Live banners" value={publishedBanners} tone="amber"/>
    </div>

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
        <div><h2 className="text-lg font-extrabold">Promotional banners</h2><p className="mt-1 text-sm text-slate-500">Banner placement shows exactly where it appears on the storefront.</p></div>
        <Link href="/admin/content/banners/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7b2cbf] px-4 text-sm font-bold text-white hover:bg-[#6922a8]"><Plus size={17}/> Add banner</Link>
      </div>
      {banners.length ? <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm">
        <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Banner</th><th className="px-5 py-3">Website section</th><th className="px-5 py-3">Destination</th><th className="px-5 py-3">Schedule</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{banners.map(banner => { const placement = bannerPlacement(banner.placement); return <ClickableTableRow key={banner.id} href={`/admin/content/banners/${banner.id}`} label={`Open banner ${banner.title}`}>
          <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50"><SafeImage src={banner.imageUrl} alt="" className="size-full object-cover"/></span><div className="min-w-0"><b className="block max-w-64 truncate">{banner.title}</b><p className="mt-1 text-xs text-slate-500">Display order {banner.sortOrder}</p></div></div></td>
          <td className="px-5 py-4"><b className="block">{placement.page}</b><p className="mt-1 text-xs text-slate-500">{placement.label}</p><Link href={placement.path} target="_blank" className="mt-1 inline-block text-xs font-bold text-[#7b2cbf] hover:underline">Open website section</Link></td>
          <td className="max-w-60 px-5 py-4 text-slate-600"><p className="truncate">{banner.linkUrl || "/medicines"}</p></td>
          <td className="px-5 py-4 text-xs text-slate-500"><p>{banner.startsAt ? `Starts ${banner.startsAt.toLocaleDateString("en-IN")}` : "Starts immediately"}</p><p className="mt-1">{banner.endsAt ? `Ends ${banner.endsAt.toLocaleDateString("en-IN")}` : "No end date"}</p></td>
          <td className="px-5 py-4"><form action={toggleBanner}><input type="hidden" name="id" value={banner.id}/><input type="hidden" name="active" value={String(!banner.active)}/><button className={`rounded-full px-3 py-1.5 text-xs font-bold ${banner.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{banner.active ? "Published" : "Draft"}</button></form></td>
          <td className="px-5 py-4"><div className="flex justify-end"><form action={deleteBanner}><input type="hidden" name="id" value={banner.id}/><DeleteButton label=""/></form></div></td>
        </ClickableTableRow>; })}</tbody>
      </table></div> : <Empty icon={Image} title="No banners yet" text="Add a banner and select where it should appear on the website."/>}
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
        <div><h2 className="text-lg font-extrabold">Website content</h2><p className="mt-1 text-sm text-slate-500">Homepage sections, FAQs, pages, testimonials and health resources.</p></div>
        <Link href="/admin/content/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 text-sm font-bold text-[#7b2cbf] hover:bg-violet-100"><Plus size={17}/> Add content</Link>
      </div>
      {entries.length ? <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Content</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Page / destination</th><th className="px-5 py-3">Updated</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{entries.map(entry => <ClickableTableRow key={entry.id} href={`/admin/content/entries/${entry.id}`} label={`Open content ${entry.title}`}>
          <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100 text-xs font-bold text-slate-400">{entry.imageUrl ? <SafeImage src={entry.imageUrl} alt="" className="size-full object-cover"/> : entry.type.slice(0, 2)}</span><div className="min-w-0"><b className="block max-w-80 truncate">{entry.title}</b><p className="mt-1 max-w-80 truncate text-xs text-slate-500">{entry.subtitle || entry.body || "No supporting text"}</p></div></div></td>
          <td className="px-5 py-4"><span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-[#7b2cbf]">{contentTypeLabel(entry.type)}</span></td>
          <td className="max-w-60 px-5 py-4 text-slate-600"><p className="truncate">{entry.linkUrl || (entry.slug ? `/${entry.slug}` : "Homepage section")}</p></td>
          <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{entry.updatedAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
          <td className="px-5 py-4"><form action={toggleCmsEntry}><input type="hidden" name="id" value={entry.id}/><input type="hidden" name="active" value={String(!entry.active)}/><button className={`rounded-full px-3 py-1.5 text-xs font-bold ${entry.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{entry.active ? "Published" : "Draft"}</button></form></td>
          <td className="px-5 py-4"><div className="flex justify-end"><form action={deleteCmsEntry}><input type="hidden" name="id" value={entry.id}/><DeleteButton label=""/></form></div></td>
        </ClickableTableRow>)}</tbody>
      </table></div> : <Empty icon={FileText} title="No website content" text="Create the first customer-facing content entry."/>}
    </section>
  </section>;
}

const tones = { violet: "bg-violet-50 text-[#7b2cbf]", emerald: "bg-emerald-50 text-emerald-600", blue: "bg-blue-50 text-blue-600", amber: "bg-amber-50 text-amber-600" };
function Summary({ icon: Icon, label, value, tone }) { return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><span className={`grid size-10 place-items-center rounded-xl ${tones[tone]}`}><Icon size={19}/></span><b className="text-2xl font-black">{value}</b></div><p className="mt-4 text-sm font-extrabold">{label}</p></div>; }
function Empty({ icon: Icon, title, text }) { return <div className="p-14 text-center"><Icon className="mx-auto text-slate-300" size={36}/><p className="mt-3 font-bold">{title}</p><p className="mt-1 text-sm text-slate-500">{text}</p></div>; }
