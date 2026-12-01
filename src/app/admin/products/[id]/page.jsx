import Link from "next/link";
import { notFound } from "next/navigation";
import { Boxes, Edit3, ExternalLink, Package, Warehouse } from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProductDetails({ params }) {
  const { id } = await params;
  const product = await db.product.findUnique({
    where: { id },
    include: { brand: true, category: true, subcategory: true, images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!product) notFound();
  const image = product.imageUrl || product.images[0]?.url;

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/products" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to products</Link>
    <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Product details</p><h1 className="mt-1 text-3xl font-extrabold">{product.name}</h1><p className="mt-1 font-mono text-sm text-slate-500">{product.sku || product.id}</p></div>
      <div className="flex flex-wrap gap-2"><Link href={`/products/${product.slug}`} target="_blank" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"><ExternalLink size={16}/> Storefront</Link><Link href={`/admin/products/${product.id}/edit`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#7b2cbf] px-4 text-sm font-bold text-white hover:bg-[#6922a5]"><Edit3 size={16}/> Edit product</Link></div>
    </div>

    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid aspect-square place-items-center bg-slate-50 p-6">{image ? <img src={image} alt={product.name} className="max-h-full max-w-full object-contain"/> : <Package size={54} className="text-slate-300"/>}</div>
        <div className="border-t border-slate-100 p-5"><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${product.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{product.active ? "Published" : "Draft"}</span><p className="mt-4 text-xs text-slate-500">Last updated</p><p className="mt-1 text-sm font-semibold">{product.updatedAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>
      </article>
      <div className="space-y-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Catalogue information</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><Info icon={Boxes} label="Category" value={product.category?.name || "Uncategorised"}/><Info icon={Boxes} label="Subcategory" value={product.subcategory?.name || "Not assigned"}/><Info icon={Package} label="Brand" value={product.brand?.name || "Not assigned"}/><Info icon={Warehouse} label="Stock" value={`${product.stock} units`}/></div></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Pricing</h2><div className="mt-4 grid gap-4 sm:grid-cols-3"><Metric label="Selling price" value={product.price == null ? "Not set" : `₹${Number(product.price).toLocaleString("en-IN")}`}/><Metric label="MRP" value={product.mrp == null ? "Not set" : `₹${Number(product.mrp).toLocaleString("en-IN")}`}/><Metric label="Discount" value={product.discount == null ? "Not set" : `${Number(product.discount)}%`}/></div></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Description</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{product.description || product.shortDescription || "No product description has been added."}</p></article>
      </div>
    </div>
  </section>;
}

function Info({ icon: Icon, label, value }) { return <div className="flex gap-3 rounded-xl bg-slate-50 p-4"><Icon size={18} className="mt-0.5 shrink-0 text-[#7b2cbf]"/><div><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-bold">{value}</p></div></div>; }
function Metric({ label, value }) { return <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-extrabold">{value}</p></div>; }
