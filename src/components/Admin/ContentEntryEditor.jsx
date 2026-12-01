import { CONTENT_TYPES } from "@/lib/adminContent";
import { SubmitButton } from "./FormControls";

const input = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-normal outline-none transition focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100";
const label = "block text-sm font-bold text-slate-700";

export default function ContentEntryEditor({ action, entry }) {
  return <form action={action} className="space-y-5">
    {entry && <input type="hidden" name="id" value={entry.id}/>} 
    <div className="grid gap-5 md:grid-cols-2">
      <label className={label}>Content type<select name="type" required defaultValue={entry?.type || "HOME_HERO"} className={input}>{CONTENT_TYPES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>
      <label className={label}>Title / name<input name="title" required defaultValue={entry?.title || ""} className={input} placeholder="Content heading or person name"/></label>
      <label className={label}>URL slug <span className="font-normal text-slate-400">(for pages)</span><input name="slug" defaultValue={entry?.slug || ""} className={input} placeholder="Generated automatically where needed"/></label>
      <label className={label}>Subtitle / location<input name="subtitle" defaultValue={entry?.subtitle || ""} className={input} placeholder="Supporting text, source or location"/></label>
      <label className={label}>Badge / short label<input name="badge" defaultValue={entry?.badge || ""} className={input} placeholder="Optional saving, date or badge"/></label>
      <label className={label}>Image URL<input name="imageUrl" defaultValue={entry?.imageUrl || ""} className={input} placeholder="https://example.com/image.jpg or /img/image.jpg"/></label>
      <label className={`${label} md:col-span-2`}>Destination URL<input name="linkUrl" defaultValue={entry?.linkUrl || ""} className={input} placeholder="/page or https://example.com"/></label>
      <label className={`${label} md:col-span-2`}>Body / description<textarea name="body" rows="7" defaultValue={entry?.body || ""} className={`${input} h-auto py-3`} placeholder="Full content or description"/></label>
    </div>
    <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold"><input type="checkbox" name="active" defaultChecked={entry ? entry.active : true} className="size-4 accent-[#7b2cbf]"/>Publish this content on the website</label>
    <SubmitButton>{entry ? "Save changes" : "Create content"}</SubmitButton>
  </form>;
}
