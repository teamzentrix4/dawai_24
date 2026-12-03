import { db } from "@/lib/db";
import { createCoupon, createPromotion, deleteCoupon, deletePromotion, toggleCoupon, togglePromotion } from "../actions";

export const dynamic = "force-dynamic";

const field = "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100";
const formatOffer = (coupon) => coupon.type === "PERCENT" ? `${Number(coupon.value)}% off` : `₹${Number(coupon.value).toLocaleString("en-IN")} off`;
const schedule = (item) => {
  if (!item.startsAt && !item.endsAt) return "Always available";
  return `${item.startsAt?.toLocaleDateString("en-IN") || "Now"} – ${item.endsAt?.toLocaleDateString("en-IN") || "No end date"}`;
};

function Status({ active }) {
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{active ? "Active" : "Paused"}</span>;
}

export default async function MarketingPage() {
  const [coupons, promotions, products] = await Promise.all([
    db.coupon.findMany({ orderBy: { code: "asc" } }),
    db.promotion.findMany({ include: { product: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { active: true }, select: { id: true, name: true, sku: true }, orderBy: { name: "asc" } }),
  ]);

  return <section className="pb-10">
    <h1 className="text-3xl font-extrabold tracking-tight">Marketing</h1>
    <p className="mt-1 text-sm text-slate-500">Create checkout coupons and product-card promotions from one place.</p>

    <div className="mt-7 grid gap-7 xl:grid-cols-2">
      <div className="space-y-5">
        <form action={createCoupon} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div><h2 className="text-lg font-extrabold">Create coupon</h2><p className="text-xs text-slate-500">Active coupons appear on product cards and can be applied at checkout.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">Coupon code<input name="code" required maxLength={30} placeholder="WELCOME10" className={`${field} mt-1 uppercase`} /></label>
            <label className="text-xs font-bold text-slate-600">Discount type<select name="type" className={`${field} mt-1`}><option value="PERCENT">Percentage</option><option value="FIXED">Fixed amount</option></select></label>
            <label className="text-xs font-bold text-slate-600">Discount value<input name="value" required type="number" min="0.01" step="0.01" placeholder="10" className={`${field} mt-1`} /></label>
            <label className="text-xs font-bold text-slate-600">Minimum order value<input name="minOrderValue" type="number" min="0" step="0.01" placeholder="0" className={`${field} mt-1`} /></label>
            <label className="text-xs font-bold text-slate-600">Starts at<input name="startsAt" type="datetime-local" className={`${field} mt-1`} /></label>
            <label className="text-xs font-bold text-slate-600">Ends at<input name="endsAt" type="datetime-local" className={`${field} mt-1`} /></label>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input name="active" type="checkbox" defaultChecked className="size-4 accent-[#7b2cbf]" /> Publish immediately</label>
          <button className="rounded-xl bg-[#7b2cbf] px-5 py-3 text-sm font-bold text-white hover:bg-[#6922a8]">Save coupon</button>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-extrabold">Coupons</h2><p className="text-xs text-slate-500">{coupons.length} created</p></div>
          {coupons.length ? <div className="divide-y divide-slate-100">{coupons.map((coupon) => <div key={coupon.id} className="p-5 text-sm">
            <div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><b className="font-mono text-base text-[#7b2cbf]">{coupon.code}</b><Status active={coupon.active} /></div><p className="mt-1 font-semibold">{formatOffer(coupon)}{Number(coupon.minOrderValue) > 0 ? ` above ₹${Number(coupon.minOrderValue).toLocaleString("en-IN")}` : ""}</p><p className="mt-1 text-xs text-slate-400">{schedule(coupon)}</p></div>
              <div className="flex gap-3"><form action={toggleCoupon}><input type="hidden" name="id" value={coupon.id} /><input type="hidden" name="active" value={String(!coupon.active)} /><button className="text-xs font-bold text-[#7b2cbf]">{coupon.active ? "Pause" : "Activate"}</button></form><form action={deleteCoupon}><input type="hidden" name="id" value={coupon.id} /><button className="text-xs font-bold text-red-600">Delete</button></form></div>
            </div>
          </div>)}</div> : <div className="p-10 text-center text-sm text-slate-500">No coupons yet.</div>}
        </div>
      </div>

      <div className="space-y-5">
        <form action={createPromotion} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div><h2 className="text-lg font-extrabold">Create promotion</h2><p className="text-xs text-slate-500">Add a scheduled promotional badge to all cards or one product.</p></div>
          <label className="block text-xs font-bold text-slate-600">Internal name<input name="name" required maxLength={100} placeholder="Weekend wellness sale" className={`${field} mt-1`} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">Card badge<input name="badge" required maxLength={40} placeholder="Weekend Deal" className={`${field} mt-1`} /></label>
            <label className="text-xs font-bold text-slate-600">Show on<select name="productId" className={`${field} mt-1`}><option value="ALL">All product cards</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}{product.sku ? ` (${product.sku})` : ""}</option>)}</select></label>
          </div>
          <label className="block text-xs font-bold text-slate-600">Short message<input name="description" maxLength={160} placeholder="Limited-time savings available" className={`${field} mt-1`} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">Starts at<input name="startsAt" type="datetime-local" className={`${field} mt-1`} /></label>
            <label className="text-xs font-bold text-slate-600">Ends at<input name="endsAt" type="datetime-local" className={`${field} mt-1`} /></label>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input name="active" type="checkbox" defaultChecked className="size-4 accent-[#7b2cbf]" /> Publish immediately</label>
          <button className="rounded-xl bg-[#7b2cbf] px-5 py-3 text-sm font-bold text-white hover:bg-[#6922a8]">Save promotion</button>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-extrabold">Promotions</h2><p className="text-xs text-slate-500">{promotions.length} created</p></div>
          {promotions.length ? <div className="divide-y divide-slate-100">{promotions.map((promotion) => <div key={promotion.id} className="p-5 text-sm">
            <div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><b>{promotion.name}</b><Status active={promotion.active} /></div><p className="mt-1 text-[#7b2cbf]"><span className="font-bold">{promotion.badge}</span>{promotion.description ? ` · ${promotion.description}` : ""}</p><p className="mt-1 text-xs text-slate-500">Cards: {promotion.product?.name || "All products"}</p><p className="mt-1 text-xs text-slate-400">{schedule(promotion)}</p></div>
              <div className="flex gap-3"><form action={togglePromotion}><input type="hidden" name="id" value={promotion.id} /><input type="hidden" name="active" value={String(!promotion.active)} /><button className="text-xs font-bold text-[#7b2cbf]">{promotion.active ? "Pause" : "Activate"}</button></form><form action={deletePromotion}><input type="hidden" name="id" value={promotion.id} /><button className="text-xs font-bold text-red-600">Delete</button></form></div>
            </div>
          </div>)}</div> : <div className="p-10 text-center text-sm text-slate-500">No promotions yet.</div>}
        </div>
      </div>
    </div>
  </section>;
}
