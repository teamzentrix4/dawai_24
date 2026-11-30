"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  Eye,
  FileClock,
  Package,
  PackageCheck,
  PackageOpen,
  PackageX,
  Search,
  SlidersHorizontal,
  TriangleAlert,
} from "lucide-react";
import { DeleteButton } from "./FormControls";

const FILTERS = [
  { key: "all", label: "Total products", shortLabel: "All products", description: "Complete product catalogue", icon: Package, tone: "violet" },
  { key: "published", label: "Published", description: "Visible on the storefront", icon: CheckCircle2, tone: "emerald" },
  { key: "draft", label: "Draft", description: "Not visible to customers", icon: FileClock, tone: "slate" },
  { key: "in_stock", label: "In stock", description: "More than 5 units", icon: PackageCheck, tone: "blue" },
  { key: "low_stock", label: "Low stock", description: "Between 1 and 5 units", icon: TriangleAlert, tone: "amber" },
  { key: "out_of_stock", label: "Out of stock", description: "No units available", icon: PackageX, tone: "red" },
];

const TONES = {
  violet: { icon: "bg-violet-50 text-[#7b2cbf]", active: "border-[#7b2cbf] bg-violet-50/60 ring-2 ring-violet-100" },
  emerald: { icon: "bg-emerald-50 text-emerald-600", active: "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-100" },
  slate: { icon: "bg-slate-100 text-slate-600", active: "border-slate-500 bg-slate-50 ring-2 ring-slate-100" },
  blue: { icon: "bg-blue-50 text-blue-600", active: "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100" },
  amber: { icon: "bg-amber-50 text-amber-600", active: "border-amber-500 bg-amber-50/60 ring-2 ring-amber-100" },
  red: { icon: "bg-red-50 text-red-600", active: "border-red-500 bg-red-50/60 ring-2 ring-red-100" },
};

function matchesFilter(product, filter) {
  if (filter === "published") return product.active;
  if (filter === "draft") return !product.active;
  if (filter === "in_stock") return product.stock > 5;
  if (filter === "low_stock") return product.stock > 0 && product.stock <= 5;
  if (filter === "out_of_stock") return product.stock === 0;
  return true;
}

export default function ProductTable({ products, deleteAction, toggleAction }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const counts = useMemo(() => Object.fromEntries(
    FILTERS.map((item) => [item.key, products.filter((product) => matchesFilter(product, item.key)).length]),
  ), [products]);

  const list = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery = !normalizedQuery
        || product.name.toLowerCase().includes(normalizedQuery)
        || product.sku.toLowerCase().includes(normalizedQuery)
        || product.brand.toLowerCase().includes(normalizedQuery);
      return matchesQuery && matchesFilter(product, filter);
    });
  }, [products, query, filter]);

  const selectedFilter = FILTERS.find((item) => item.key === filter) || FILTERS[0];

  return <>
    <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {FILTERS.map((item) => {
        const Icon = item.icon;
        const active = filter === item.key;
        const tone = TONES[item.tone];
        return <button
          key={item.key}
          type="button"
          aria-pressed={active}
          onClick={() => setFilter(item.key)}
          className={`group rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${active ? tone.active : "border-slate-200 bg-white hover:border-slate-300"}`}
        >
          <div className="flex items-start justify-between gap-3">
            <span className={`grid size-10 place-items-center rounded-xl ${tone.icon}`}><Icon size={19}/></span>
            <span className="text-2xl font-black text-slate-900">{counts[item.key]}</span>
          </div>
          <p className="mt-4 text-sm font-extrabold text-slate-900">{item.label}</p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{item.description}</p>
        </button>;
      })}
    </div>

    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-[#7b2cbf]"
            placeholder="Search name, SKU or brand..."
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-slate-400"/>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Filter products"
          >
            {FILTERS.map((item) => <option key={item.key} value={item.key}>{item.shortLabel || item.label}</option>)}
          </select>
        </div>
        <span className="whitespace-nowrap text-xs font-semibold text-slate-400">
          {list.length} result{list.length === 1 ? "" : "s"} · {selectedFilter.label}
        </span>
      </div>

      {list.length ? <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>{["Product", "SKU", "Category", "Pricing", "Stock", "Status", "Actions"].map((heading) => <th key={heading} className="px-5 py-3 font-bold">{heading}</th>)}</tr>
          </thead>
          <tbody>{list.map((product) => <tr key={product.id} className="border-t border-slate-100 transition hover:bg-slate-50/60">
            <td className="px-5 py-4"><div className="flex items-center gap-3">
              <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border bg-slate-50">
                {product.imageUrl ? <img src={product.imageUrl} alt="" className="size-full object-contain"/> : <PackageOpen size={18} className="text-slate-300"/>}
              </div>
              <div><b className="line-clamp-1">{product.name}</b><p className="text-xs text-slate-400">{product.brand || "No brand"}</p></div>
            </div></td>
            <td className="px-5 font-mono text-xs text-slate-600">{product.sku || "—"}</td>
            <td className="px-5"><p>{product.category}</p><p className="text-xs text-slate-400">{product.subcategory || "Uncategorised"}</p></td>
            <td className="px-5"><b>{product.price == null ? "—" : `₹${product.price.toLocaleString("en-IN")}`}</b>{product.mrp != null && product.price != null && product.mrp > product.price && <p className="text-xs text-slate-400 line-through">₹{product.mrp.toLocaleString("en-IN")}</p>}</td>
            <td className="px-5"><span className={`font-bold ${product.stock <= 5 ? "text-orange-600" : "text-slate-700"}`}>{product.stock}</span><p className="text-[10px] text-slate-400">{product.stock === 0 ? "Out of stock" : product.stock <= 5 ? "Low stock" : "In stock"}</p></td>
            <td className="px-5"><form action={toggleAction}><input type="hidden" name="id" value={product.id}/><input type="hidden" name="active" value={String(!product.active)}/><button className={`rounded-full px-2.5 py-1 text-xs font-bold ${product.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{product.active ? "Published" : "Draft"}</button></form></td>
            <td className="px-5"><div className="flex items-center gap-1">
              <Link href={`/products/${product.slug}`} target="_blank" title="View storefront" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Eye size={16}/></Link>
              <Link href={`/admin/products/${product.id}/edit`} title="Edit" className="rounded-lg p-2 text-[#7b2cbf] hover:bg-violet-50"><Edit3 size={16}/></Link>
              <form action={deleteAction}><input type="hidden" name="id" value={product.id}/><DeleteButton label=""/></form>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div> : <div className="p-14 text-center">
        <PackageOpen className="mx-auto text-slate-300" size={34}/>
        <p className="mt-3 font-bold">No {selectedFilter.label.toLowerCase()} found</p>
        <p className="mt-1 text-sm text-slate-500">Try changing the search or selecting another summary card.</p>
      </div>}
    </div>
  </>;
}
