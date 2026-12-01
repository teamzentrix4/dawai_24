import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Package, UserRound, WalletCards } from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CustomerDetails({ params }) {
  const { id } = await params;
  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      addresses: { orderBy: { createdAt: "desc" } },
      walletTransactions: { orderBy: { createdAt: "desc" }, take: 20 },
      orders: { orderBy: { createdAt: "desc" }, take: 20, select: { id: true, orderNumber: true, status: true, total: true, createdAt: true } },
    },
  });
  if (!customer) notFound();
  const walletTotals = await db.walletTransaction.aggregate({ where: { customerId: id }, _sum: { amount: true } });
  const walletBalance = Number(walletTotals._sum.amount || 0);

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/customers" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to customers</Link>
    <div className="mt-5 flex items-center gap-4">
      <span className="grid size-14 place-items-center rounded-2xl bg-violet-100 text-xl font-black uppercase text-violet-700">{customer.name?.charAt(0) || "C"}</span>
      <div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Customer details</p><h1 className="text-3xl font-extrabold">{customer.name || "Unnamed customer"}</h1><p className="mt-1 text-sm text-slate-500">Joined {customer.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}</p></div>
    </div>

    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      <Summary icon={UserRound} label="Contact" value={customer.email || customer.phone || "Not provided"}/>
      <Summary icon={Package} label="Orders" value={String(customer.orders.length)}/>
      <Summary icon={WalletCards} label="Wallet balance" value={`₹${walletBalance.toLocaleString("en-IN")}`}/>
    </div>

    <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
      <Panel title="Recent orders">
        {customer.orders.length ? <div className="divide-y divide-slate-100">{customer.orders.map(order => <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-violet-50/40">
          <div><b>{order.orderNumber}</b><p className="mt-1 text-xs text-slate-500">{order.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>
          <div className="text-right"><b>₹{Number(order.total).toLocaleString("en-IN")}</b><p className="mt-1 text-xs text-slate-500">{order.status.replaceAll("_", " ")}</p></div>
        </Link>)}</div> : <Empty text="No orders placed yet."/>}
      </Panel>
      <Panel title="Saved addresses">
        {customer.addresses.length ? <div className="divide-y divide-slate-100">{customer.addresses.map(address => <div key={address.id} className="flex gap-3 px-5 py-4"><MapPin size={18} className="mt-0.5 shrink-0 text-[#7b2cbf]"/><div><b>{address.name}</b><p className="mt-1 text-sm text-slate-600">{address.address}, {address.city} - {address.pin}</p><p className="mt-1 text-xs text-slate-500">{address.phone}</p></div></div>)}</div> : <Empty text="No saved addresses."/>}
      </Panel>
      <div className="lg:col-span-2"><Panel title="Wallet transactions">
        {customer.walletTransactions.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Description</th><th className="px-5 py-3">Type</th><th className="px-5 py-3 text-right">Amount</th></tr></thead><tbody className="divide-y divide-slate-100">{customer.walletTransactions.map(transaction => <tr key={transaction.id}><td className="px-5 py-4 text-slate-500">{transaction.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td><td className="px-5 py-4 font-semibold">{transaction.description}</td><td className="px-5 py-4">{transaction.type}</td><td className={`px-5 py-4 text-right font-bold ${Number(transaction.amount) >= 0 ? "text-emerald-600" : "text-red-600"}`}>{Number(transaction.amount) >= 0 ? "+" : "-"}₹{Math.abs(Number(transaction.amount)).toLocaleString("en-IN")}</td></tr>)}</tbody></table></div> : <Empty text="No wallet transactions."/>}
      </Panel></div>
    </div>
  </section>;
}

function Summary({ icon: Icon, label, value }) { return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Icon size={20} className="text-[#7b2cbf]"/><p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p><p className="mt-1 break-words text-lg font-extrabold">{value}</p></div>; }
function Panel({ title, children }) { return <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><h2 className="border-b border-slate-100 px-5 py-4 text-lg font-extrabold">{title}</h2>{children}</article>; }
function Empty({ text }) { return <p className="px-5 py-10 text-center text-sm text-slate-500">{text}</p>; }
