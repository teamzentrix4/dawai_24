import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import BannerEditor from "@/components/Admin/BannerEditor";
import { bannerPlacement } from "@/lib/adminContent";
import { updateBanner } from "../../../actions";
import SafeImage from "@/components/Common/SafeImage";

export const dynamic = "force-dynamic";

export default async function BannerDetails({ params }) {
  const { id } = await params;
  const banner = await db.banner.findUnique({ where: { id } });
  if (!banner) notFound();
  const placement = bannerPlacement(banner.placement);

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/content" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to banners & content</Link>
    <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Promotional banner</p><h1 className="mt-1 text-3xl font-extrabold">{banner.title}</h1><p className="mt-1 text-sm text-slate-500">{placement.label}</p></div><Link href={placement.path} target="_blank" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold hover:bg-slate-50"><ExternalLink size={16}/> Open website section</Link></div>
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-5 py-4"><h2 className="text-lg font-extrabold">Banner preview</h2></div><div className="bg-slate-50 p-5"><div className="mx-auto aspect-[2.4/1] max-w-5xl overflow-hidden rounded-xl border bg-white"><SafeImage src={banner.imageUrl} alt={banner.title} className="size-full object-cover" fallbackClassName="text-sm"/></div></div></div>
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="mb-5 text-lg font-extrabold">Edit banner</h2><BannerEditor action={updateBanner} banner={banner}/></div>
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-[#7b2cbf]"><MapPin size={19}/></span><h2 className="mt-4 text-lg font-extrabold">Website placement</h2><p className="mt-2 font-bold">{placement.page}</p><p className="mt-1 text-sm leading-6 text-slate-500">{placement.description}</p><dl className="mt-5 space-y-4 text-sm"><Detail label="Status" value={banner.active ? "Published" : "Draft"}/><Detail label="Destination" value={banner.linkUrl || "/medicines"}/><Detail label="Display order" value={banner.sortOrder}/><Detail label="Last updated" value={banner.updatedAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}/></dl></aside>
    </div>
  </section>;
}

function Detail({ label, value }) { return <div><dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 break-words font-bold text-slate-700">{value}</dd></div>; }
