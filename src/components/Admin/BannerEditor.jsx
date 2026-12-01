import { BANNER_PLACEMENTS } from "@/lib/adminContent";
import { SubmitButton } from "./FormControls";

const input = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-normal outline-none transition focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100";
const label = "block text-sm font-bold text-slate-700";
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 16) : "";

export default function BannerEditor({ action, banner }) {
  return <form action={action} className="space-y-5">
    {banner && <input type="hidden" name="id" value={banner.id}/>} 
    <div className="grid gap-5 md:grid-cols-2">
      <label className={label}>Banner title<input name="title" required defaultValue={banner?.title || ""} className={input} placeholder="Example: Save up to 60%"/></label>
      <label className={label}>Website section<select name="placement" defaultValue={banner?.placement || "HOME_PROMO"} className={input}>{BANNER_PLACEMENTS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label className={`${label} md:col-span-2`}>Banner image URL<input name="imageUrl" required defaultValue={banner?.imageUrl || ""} className={input} placeholder="https://example.com/banner.jpg or /img/banner.jpg"/><span className="mt-1.5 block text-xs font-normal text-slate-500">Use a public HTTPS URL or an existing /img path. Recommended ratio: 2.4:1.</span></label>
      <label className={label}>Destination URL<input name="linkUrl" defaultValue={banner?.linkUrl || ""} className={input} placeholder="/medicines or https://example.com"/></label>
      <label className={label}>Display order<input name="sortOrder" type="number" min="0" defaultValue={banner?.sortOrder ?? 0} className={input}/></label>
      <label className={label}>Start date <span className="font-normal text-slate-400">(optional)</span><input name="startsAt" type="datetime-local" defaultValue={dateValue(banner?.startsAt)} className={input}/></label>
      <label className={label}>End date <span className="font-normal text-slate-400">(optional)</span><input name="endsAt" type="datetime-local" defaultValue={dateValue(banner?.endsAt)} className={input}/></label>
    </div>
    <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold"><input type="checkbox" name="active" defaultChecked={banner ? banner.active : true} className="size-4 accent-[#7b2cbf]"/>Publish this banner on the website</label>
    <SubmitButton>{banner ? "Save banner" : "Publish banner"}</SubmitButton>
  </form>;
}
