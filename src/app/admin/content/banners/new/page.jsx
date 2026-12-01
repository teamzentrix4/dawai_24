import Link from "next/link";
import BannerEditor from "@/components/Admin/BannerEditor";
import { createBanner } from "../../../actions";

export default function NewBannerPage() {
  return <section className="mx-auto max-w-5xl">
    <Link href="/admin/content" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to banners & content</Link>
    <div className="mt-5"><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Promotional banner</p><h1 className="mt-1 text-3xl font-extrabold">Add new banner</h1><p className="mt-1 text-sm text-slate-500">Choose its website section, schedule and click destination.</p></div>
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><BannerEditor action={createBanner}/></div>
  </section>;
}
