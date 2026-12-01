import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Package, Phone, UserRound } from "lucide-react";
import { db } from "@/lib/db";
import { updateOrderStatus } from "../../actions";

export const dynamic = "force-dynamic";
const STATUSES = ["PENDING", "CONFIRMED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];
const statusStyles = { PENDING: "bg-amber-50 text-amber-700", CONFIRMED: "bg-blue-50 text-blue-700", PACKED: "bg-violet-50 text-violet-700", OUT_FOR_DELIVERY: "bg-cyan-50 text-cyan-700", DELIVERED: "bg-emerald-50 text-emerald-700", CANCELLED: "bg-red-50 text-red-700", RETURNED: "bg-slate-100 text-slate-700" };

export default async function OrderDetails({ params }) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { customer: true, items: { include: { product: { select: { id: true } } }, orderBy: { id: "asc" } } } });
  if (!order) notFound();

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/orders" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to orders</Link>
    <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Order details</p><h1 className="mt-1 text-3xl font-extrabold">{order.orderNumber}</h1><p className="mt-1 text-sm text-slate-500">Placed {order.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>
      <span className={`w-fit rounded-full px-3 py-1.5 text-sm font-bold ${statusStyles[order.status]}`}>{order.status.replaceAll("_", " ")}</span>
    </div>
    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-5 py-4 text-lg font-extrabold">Products</h2>
          <div className="divide-y divide-slate-100">{order.items.map(item => <div key={item.id} className="flex items-start justify-between gap-4 px-5 py-4"><div className="flex gap-3"><span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-[#7b2cbf]"><Package size={18}/></span><div>{item.product?.id ? <Link href={`/admin/products/${item.product.id}/edit`} className="font-bold hover:text-[#7b2cbf]">{item.name}</Link> : <b>{item.name}</b>}<p className="mt-1 text-xs text-slate-500">Quantity: {item.quantity} × ₹{Number(item.unitPrice).toLocaleString("en-IN")}</p></div></div><b className="whitespace-nowrap">₹{(item.quantity * Number(item.unitPrice)).toLocaleString("en-IN")}</b></div>)}</div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Delivery details</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><Info icon={UserRound} label="Recipient" value={order.deliveryName || order.customer?.name || "Guest customer"}/><Info icon={Phone} label="Phone" value={order.deliveryPhone || order.customer?.phone || "Not provided"}/><div className="sm:col-span-2"><Info icon={MapPin} label="Address" value={[order.deliveryAddress, order.deliveryCity, order.deliveryPin].filter(Boolean).join(", ") || "Not provided"}/></div></div></article>
      </div>
      <aside className="sticky top-24 space-y-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Update status</h2><form action={updateOrderStatus} className="mt-4 space-y-3"><input type="hidden" name="id" value={order.id}/><select name="status" defaultValue={order.status} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7b2cbf]">{STATUSES.map(status => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select><button type="submit" data-pending-label="Updating..." className="h-11 w-full rounded-xl bg-[#7b2cbf] text-sm font-bold text-white hover:bg-[#6922a5]">Update order</button></form></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Payment summary</h2><dl className="mt-4 space-y-3 text-sm"><Money label="Subtotal" value={order.subtotal}/><Money label="Discount" value={-Number(order.discount)}/><Money label="Delivery fee" value={order.deliveryFee}/><div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold"><dt>Total</dt><dd>₹{Number(order.total).toLocaleString("en-IN")}</dd></div></dl><p className="mt-4 text-xs font-semibold text-slate-500">Payment: {order.paymentMethod?.replaceAll("_", " ") || "Not recorded"}</p></article>
      </aside>
    </div>
  </section>;
}

function Info({ icon: Icon, label, value }) { return <div className="flex gap-3 rounded-xl bg-slate-50 p-4"><Icon size={18} className="mt-0.5 shrink-0 text-[#7b2cbf]"/><div><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-semibold">{value}</p></div></div>; }
function Money({ label, value }) { const amount = Number(value); return <div className="flex justify-between gap-4 text-slate-600"><dt>{label}</dt><dd>{amount < 0 ? "-" : ""}₹{Math.abs(amount).toLocaleString("en-IN")}</dd></div>; }
