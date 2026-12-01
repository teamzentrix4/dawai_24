import Link from "next/link";
import { notFound } from "next/navigation";
import { Boxes, CheckCircle2, Package, XCircle } from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CategoryDetails({ params }) {
  const { id } = await params;
  const category = await db.category.findUnique({
    where: { id },
    include: {
      subcategories: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } },
      products: { orderBy: { updatedAt: "desc" }, take: 20, select: { id: true, name: true, sku: true, active: true, stock: true, price: true, subcategory: { select: { name: true } } } },
      _count: { select: { products: true, subcategories: true } },
    },
  });
  if (!category) notFound();

  return <section className="mx-auto max-w-6xl">
    <Link href="/admin/categories" className="text-sm font-bold text-[#7b2cbf] hover:underline">Back to categories</Link>
    <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="flex items-center gap-4">
        <span className="grid size-16 place-items-center overflow-hidden rounded-2xl bg-violet-50 text-[#7b2cbf]">{category.imageUrl ? <img src={category.imageUrl} alt="" className="size-full object-cover"/> : <Boxes size={26}/>}</span>
        <div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#7b2cbf]">Category details</p><h1 className="text-3xl font-extrabold">{category.name}</h1><p className="mt-1 text-sm text-slate-500">/{category.slug}</p></div>
      </div>
      <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${category.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>{category.active ? <CheckCircle2 size={15}/> : <XCircle size={15}/>} {category.active ? "Active" : "Hidden"}</span>
    </div>

    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <Summary label="Subcategories" value={category._count.subcategories}/><Summary label="Products" value={category._count.products}/>
    </div>
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-4 text-lg font-extrabold">Subcategories</h2>
        {category.subcategories.length ? <div className="divide-y divide-slate-100">{category.subcategories.map(subcategory => <div key={subcategory.id} className="flex items-center justify-between gap-3 px-5 py-4"><div><b>{subcategory.name}</b><p className="mt-1 text-xs text-slate-500">/{subcategory.slug}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{subcategory._count.products} products</span></div>)}</div> : <Empty text="No subcategories."/>}
      </article>
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-lg font-extrabold">Recent products</h2><p className="mt-1 text-xs text-slate-500">Showing up to 20 products from this category.</p></div>
        {category.products.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Subcategory</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{category.products.map(product => <tr key={product.id} className="hover:bg-violet-50/40"><td className="px-5 py-4"><Link href={`/admin/products/${product.id}`} className="font-bold hover:text-[#7b2cbf]">{product.name}</Link><p className="mt-1 font-mono text-xs text-slate-400">{product.sku || "No SKU"}</p></td><td className="px-5 py-4">{product.subcategory?.name || "Uncategorised"}</td><td className="px-5 py-4 font-bold">{product.stock}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${product.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{product.active ? "Published" : "Draft"}</span></td></tr>)}</tbody></table></div> : <Empty text="No products in this category."/>}
      </article>
    </div>
  </section>;
}

function Summary({ label, value }) { return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Package size={20} className="text-[#7b2cbf]"/><p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p><p className="mt-1 text-2xl font-black">{value}</p></div>; }
function Empty({ text }) { return <p className="px-5 py-10 text-center text-sm text-slate-500">{text}</p>; }
