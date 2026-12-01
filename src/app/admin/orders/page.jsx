import Link from "next/link";
import { redirect } from "next/navigation";
import { Filter, PackageOpen, Search, X } from "lucide-react";
import { db } from "@/lib/db";
import AutoFilterForm from "@/components/Admin/AutoFilterForm";
import ClickableTableRow from "@/components/Admin/ClickableTableRow";
import { updateOrderStatus } from "../actions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const STATUSES = ["PENDING", "CONFIRMED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];
const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PACKED: "bg-violet-50 text-violet-700",
  OUT_FOR_DELIVERY: "bg-cyan-50 text-cyan-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
  RETURNED: "bg-slate-100 text-slate-700",
};

function ordersHref(filters, page = 1) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/admin/orders?${params}` : "/admin/orders";
}

export default async function OrdersPage({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const status = STATUSES.includes(params.status) ? params.status : "";
  const payment = typeof params.payment === "string" ? params.payment.trim().slice(0, 30) : "";
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where = {};
  if (status) where.status = status;
  if (payment) where.paymentMethod = payment;
  if (query) {
    const match = { contains: query, mode: "insensitive" };
    where.OR = [
      { orderNumber: match },
      { deliveryName: match },
      { deliveryPhone: match },
      { customer: { is: { OR: [{ name: match }, { email: match }, { phone: match }] } } },
    ];
  }

  const [totalOrders, filteredCount, statusCounts, paymentRows, orders] = await Promise.all([
    db.order.count(),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: { status: true } }),
    db.order.findMany({
      where: { paymentMethod: { not: null } },
      distinct: ["paymentMethod"],
      select: { paymentMethod: true },
      orderBy: { paymentMethod: "asc" },
    }),
    page > Math.floor(2147483647 / PAGE_SIZE) ? [] : db.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        subtotal: true,
        discount: true,
        deliveryFee: true,
        total: true,
        paymentMethod: true,
        deliveryName: true,
        deliveryPhone: true,
        deliveryAddress: true,
        deliveryCity: true,
        deliveryPin: true,
        createdAt: true,
        customer: { select: { name: true, email: true, phone: true } },
        items: { select: { id: true, name: true, quantity: true }, orderBy: { id: "asc" } },
      },
      orderBy: [{ createdAt: sort === "oldest" ? "asc" : "desc" }, { id: "desc" }],
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
  ]);

  const pageCount = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const activeFilters = { q: query, status, payment, sort: sort === "oldest" ? sort : "" };
  if (page > pageCount) redirect(ordersHref(activeFilters, pageCount));
  const counts = Object.fromEntries(statusCounts.map(row => [row.status, row._count.status]));

  return <section>
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-3xl font-extrabold">Orders</h1>
        <p className="mt-1 text-sm text-slate-500">View checkout details and manage order fulfilment.</p>
      </div>
      <p className="text-sm font-semibold text-slate-500">{totalOrders.toLocaleString("en-IN")} total orders</p>
    </div>

    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)]">
      <AutoFilterForm key={JSON.stringify(activeFilters)} action="/admin/orders" className="border-b border-slate-200 bg-slate-50/60 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-700">
          <Filter size={16} className="text-[#7b2cbf]"/> Filter orders
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1fr)_190px_190px_170px_auto]">
          <label className="relative">
            <span className="sr-only">Search orders</span>
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input name="q" defaultValue={query} placeholder="Order number, customer, email or phone"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-[#7b2cbf] focus:ring-2 focus:ring-violet-100"/>
          </label>
          <label>
            <span className="sr-only">Order status</span>
            <select name="status" defaultValue={status} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7b2cbf]">
              <option value="">All statuses</option>
              {STATUSES.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")} ({counts[value] || 0})</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Payment method</span>
            <select name="payment" defaultValue={payment} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7b2cbf]">
              <option value="">All payment methods</option>
              {paymentRows.map(row => <option key={row.paymentMethod} value={row.paymentMethod}>{row.paymentMethod.replaceAll("_", " ")}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Sort orders</span>
            <select name="sort" defaultValue={sort} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7b2cbf]">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <div className="flex justify-end">
            {(query || status || payment || sort === "oldest") && <Link href="/admin/orders" aria-label="Clear filters" title="Clear filters" className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100"><X size={17}/></Link>}
          </div>
        </div>
      </AutoFilterForm>

      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-xs text-slate-500">
        <span>Showing {orders.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filteredCount)} of {filteredCount} matching orders</span>
        {(query || status || payment) && <span className="font-semibold text-[#7b2cbf]">Filters applied</span>}
      </div>

      {orders.length ? <div className="overflow-x-auto">
        <table className="w-full min-w-[1380px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              {["Order", "Customer", "Products", "Delivery", "Payment", "Order total", "Status", "Action"].map(label =>
                <th key={label} className="px-5 py-3 font-bold">{label}</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map(order => <ClickableTableRow key={order.id} href={`/admin/orders/${order.id}`} label={`Open order ${order.orderNumber}`} className="align-top">
              <td className="whitespace-nowrap px-5 py-4">
                <b className="text-slate-900">{order.orderNumber}</b>
                <p className="mt-1 text-xs text-slate-500">{order.createdAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
                <p className="text-[11px] text-slate-400">{order.createdAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
              </td>
              <td className="max-w-56 px-5 py-4">
                <b className="block truncate">{order.deliveryName || order.customer?.name || "Guest customer"}</b>
                <p className="mt-1 truncate text-xs text-slate-500">{order.customer?.email || "No email"}</p>
                <p className="text-xs text-slate-500">{order.deliveryPhone || order.customer?.phone || "No phone"}</p>
              </td>
              <td className="max-w-64 px-5 py-4">
                {order.items.slice(0, 2).map(item => <p key={item.id} className="truncate text-xs"><b>{item.quantity}×</b> {item.name}</p>)}
                {order.items.length > 2 && <p className="mt-1 text-[11px] font-semibold text-[#7b2cbf]">+{order.items.length - 2} more product{order.items.length === 3 ? "" : "s"}</p>}
                <p className="mt-1 text-[11px] text-slate-400">{order.items.reduce((sum, item) => sum + item.quantity, 0)} total units</p>
              </td>
              <td className="max-w-64 px-5 py-4">
                <p className="line-clamp-2 text-xs">{order.deliveryAddress || "Address unavailable"}</p>
                <p className="mt-1 text-xs text-slate-500">{[order.deliveryCity, order.deliveryPin].filter(Boolean).join(" · ") || "Location unavailable"}</p>
              </td>
              <td className="px-5 py-4">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{order.paymentMethod?.replaceAll("_", " ") || "UNKNOWN"}</span>
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                <b className="text-base">₹{Number(order.total).toLocaleString("en-IN")}</b>
                <p className="mt-1 text-[11px] text-slate-400">Subtotal ₹{Number(order.subtotal).toLocaleString("en-IN")}</p>
                {(Number(order.discount) > 0 || Number(order.deliveryFee) > 0) && <p className="text-[11px] text-slate-400">Discount ₹{Number(order.discount).toLocaleString("en-IN")} · Delivery ₹{Number(order.deliveryFee).toLocaleString("en-IN")}</p>}
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[order.status]}`}>{order.status.replaceAll("_", " ")}</span>
              </td>
              <td className="px-5 py-4">
                <form action={updateOrderStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={order.id}/>
                  <select name="status" defaultValue={order.status} aria-label={`Status for ${order.orderNumber}`} className="h-9 w-40 rounded-lg border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#7b2cbf]">
                    {STATUSES.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
                  </select>
                  <button type="submit" data-pending-label="Updating..." className="h-9 rounded-lg bg-[#7b2cbf] px-3 text-xs font-bold text-white hover:bg-[#6922a5]">Update</button>
                </form>
              </td>
            </ClickableTableRow>)}
          </tbody>
        </table>
      </div> : <div className="p-16 text-center">
        <PackageOpen size={36} className="mx-auto text-slate-300"/>
        <p className="mt-3 font-bold">{totalOrders ? "No orders match these filters" : "No orders yet"}</p>
        <p className="mt-1 text-sm text-slate-500">{totalOrders ? "Change or clear the filters to see more orders." : "Orders placed through checkout will appear here."}</p>
        {totalOrders > 0 && <Link href="/admin/orders" className="mt-4 inline-flex rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-[#7b2cbf]">Clear filters</Link>}
      </div>}

      {pageCount > 1 && <nav aria-label="Order pages" className="flex items-center justify-end gap-3 border-t border-slate-100 px-5 py-4 text-sm">
        <Link aria-disabled={page === 1} tabIndex={page === 1 ? -1 : undefined} href={page === 1 ? "#" : ordersHref(activeFilters, page - 1)}
          className={`rounded-lg border px-3 py-2 font-semibold ${page === 1 ? "pointer-events-none opacity-40" : "hover:bg-slate-50"}`}>Previous</Link>
        <span className="text-slate-500">Page <b className="text-slate-900">{page}</b> of {pageCount}</span>
        <Link aria-disabled={page === pageCount} tabIndex={page === pageCount ? -1 : undefined} href={page === pageCount ? "#" : ordersHref(activeFilters, page + 1)}
          className={`rounded-lg border px-3 py-2 font-semibold ${page === pageCount ? "pointer-events-none opacity-40" : "hover:bg-slate-50"}`}>Next</Link>
      </nav>}
    </div>
  </section>;
}
