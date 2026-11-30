"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  Info,
  LoaderCircle,
  PackageCheck,
  PackageOpen,
  RefreshCw,
  UploadCloud,
  X,
} from "lucide-react";
import { maxProductRows, optionalProductColumns, requiredProductColumns } from "@/lib/productImport";

const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#7b2cbf] px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#6922a8] disabled:cursor-not-allowed disabled:opacity-50";

function fileSize(bytes) {
  if (!bytes) return "0 KB";
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProductImportForm({ action }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState("");
  const working = useRef(false);
  const input = useRef(null);
  const counts = result?.completed ? result : result?.preview;
  const checked = Boolean(result?.preview && !result.errors?.length);
  const ready = checked && Boolean(counts?.imported || counts?.updated);
  const previewProducts = result?.previewProducts || [];
  const changeCount = Number(counts?.imported || 0) + Number(counts?.updated || 0);
  const headings = [...requiredProductColumns, ...optionalProductColumns].join("\t");

  async function run(intent) {
    if (!file || working.current) return;
    working.current = true;
    setPending(intent);
    const data = new FormData();
    data.set("workbook", file);
    data.set("intent", intent);
    try {
      setResult(await action(data));
    } catch {
      setResult({ message: "The request failed. Check the workbook and try again." });
    } finally {
      working.current = false;
      setPending("");
    }
  }

  function clearFile() {
    if (input.current) input.current.value = "";
    setFile(null);
    setResult(null);
    input.current?.focus();
  }

  return <div className="space-y-5">
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
      <form
        className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        onSubmit={(event) => { event.preventDefault(); run(ready ? "import" : "check"); }}
      >
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-violet-50 text-[#7b2cbf]"><FileSpreadsheet size={21}/></span>
            <div><h2 className="font-extrabold text-slate-900">Select Excel workbook</h2><p className="mt-0.5 text-xs text-slate-500">First sheet only · .xlsx · Maximum 2 MB</p></div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <input
            ref={input}
            id="product-workbook"
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            disabled={Boolean(pending)}
            onChange={(event) => { setFile(event.target.files[0] ?? null); setResult(null); }}
            className="sr-only"
          />

          {!file ? <label
            htmlFor="product-workbook"
            className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/30 px-6 text-center transition hover:border-[#7b2cbf] hover:bg-violet-50"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-[#7b2cbf] shadow-sm"><UploadCloud size={27}/></span>
            <strong className="mt-4 text-base text-slate-900">Choose an Excel file</strong>
            <span className="mt-1 text-sm text-slate-500">Upload up to {maxProductRows} product rows at once</span>
            <span className="mt-4 rounded-lg bg-[#7b2cbf] px-4 py-2 text-sm font-bold text-white">Browse file</span>
          </label> : <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5">
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 shadow-sm"><FileCheck2 size={23}/></span>
              <div className="min-w-0 flex-1"><b className="block truncate text-sm text-slate-900">{file.name}</b><p className="mt-1 text-xs text-slate-500">{fileSize(file.size)} · Ready to check</p></div>
              <button type="button" onClick={clearFile} disabled={Boolean(pending)} aria-label="Remove selected file" className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-white hover:text-red-600 disabled:opacity-50"><X size={18}/></button>
            </div>
          </div>}

          <div className="mt-5 flex flex-wrap gap-2">
            {!checked && !result?.completed && <button type="submit" disabled={!file || Boolean(pending)} className={primary}>
              {pending ? <LoaderCircle size={17} className="animate-spin"/> : ready ? <PackageCheck size={17}/> : <UploadCloud size={17}/>}
              {pending ? pending === "check" ? "Checking workbook..." : "Importing products..." : ready ? `Import ${changeCount} products` : "Check workbook"}
            </button>}
            {file && <button type="button" disabled={Boolean(pending)} onClick={clearFile} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={16}/>Choose another</button>}
          </div>

          {result?.message && <div role="alert" className="mt-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertCircle size={19} className="mt-0.5 shrink-0"/><p className="font-semibold">{result.message}</p></div>}
        </div>
      </form>

      <aside className="self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2"><Info size={18} className="text-[#7b2cbf]"/><h2 className="font-extrabold">Workbook requirements</h2></div>
        <ol className="mt-4 space-y-3 text-sm text-slate-600">
          <li className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-violet-50 text-xs font-bold text-[#7b2cbf]">1</span><span>Use column headings in the first row.</span></li>
          <li className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-violet-50 text-xs font-bold text-[#7b2cbf]">2</span><span><b className="text-slate-800">product_name</b> is required. New products also need a selling price.</span></li>
          <li className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-violet-50 text-xs font-bold text-[#7b2cbf]">3</span><span>All valid rows import as drafts for review.</span></li>
        </ol>
        <details className="mt-5 border-t border-slate-100 pt-4">
          <summary className="cursor-pointer text-sm font-bold text-[#7b2cbf]">View supported columns</summary>
          <textarea readOnly aria-label="Supported Excel column headings" rows={4} onFocus={(event) => event.currentTarget.select()} value={headings} className="mt-3 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[10px] leading-4 text-slate-600"/>
        </details>
      </aside>
    </div>

    {(checked || result?.completed) && <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={20}/></span><div><h2 className="font-extrabold">{result.completed ? "Import complete" : ready ? "Workbook ready" : "No changes needed"}</h2><p className="text-xs text-slate-500">{result.total || 0} product rows checked</p></div></div>
        {result.completed && <Link href="/admin/products" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#7b2cbf] px-4 text-sm font-bold text-white">View all products</Link>}
      </div>
      <div className="grid gap-px bg-slate-100 sm:grid-cols-3">
        <Summary label={result.completed ? "New drafts added" : "New drafts"} value={counts.imported}/>
        <Summary label={result.completed ? "Products updated" : "Existing updates"} value={counts.updated}/>
        <Summary label="Skipped or merged" value={counts.skipped}/>
      </div>

      {previewProducts.length > 0 && <div>
        <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-extrabold text-slate-700">{file?.name}: {changeCount} product{changeCount === 1 ? "" : "s"} ready for validation and import</h3><p className="mt-0.5 text-xs text-slate-500">Showing {previewProducts.length} products. All {changeCount} valid products will be processed.</p></div><span className="self-start rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-[#7b2cbf]">First 10 shown</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[1100px] text-left text-sm"><thead className="border-y border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500"><tr>{["Product name", "Product ID", "SKU", "Category", "Subcategory", "Brand", "Price", "Stock"].map((heading) => <th key={heading} className="px-5 py-3.5 font-bold">{heading}</th>)}</tr></thead><tbody>{previewProducts.map((product, index) => <tr key={`${product.sku}-${index}`} className="border-b border-slate-100 transition hover:bg-slate-50/70"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-white">{product.imageUrl ? <img src={product.imageUrl} alt="" className="size-full object-contain"/> : <PackageOpen size={18} className="text-slate-300"/>}</span><div><b className="block max-w-[260px] whitespace-normal leading-5">{product.name}</b><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${product.action === "New draft" ? "bg-violet-50 text-[#7b2cbf]" : "bg-blue-50 text-blue-700"}`}>{product.action}</span></div></div></td><td className="px-5 py-4 font-mono text-xs text-slate-600">{product.id}</td><td className="px-5 py-4 font-mono text-xs text-slate-600">{product.sku}</td><td className="px-5 py-4 text-slate-700">{product.category}</td><td className="px-5 py-4 text-slate-700">{product.subcategory}</td><td className="px-5 py-4 text-slate-700">{product.brand}</td><td className="px-5 py-4 font-bold">{product.price == null ? "—" : `₹${product.price.toLocaleString("en-IN")}`}</td><td className="px-5 py-4 font-bold">{product.stock}</td></tr>)}</tbody></table></div>
        {!result.completed && ready && <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/50 px-5 py-4 lg:flex-row lg:items-center">
          <label className="flex items-center gap-3 text-xs font-bold text-slate-600"><span>Matching products</span><select value="safe" disabled className="h-11 min-w-56 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700"><option value="safe">Update existing safely</option></select></label>
          <button type="button" onClick={() => run("import")} disabled={Boolean(pending)} className={`${primary} lg:ml-auto`}>
            {pending === "import" ? <LoaderCircle size={17} className="animate-spin"/> : <CheckCircle2 size={17}/>}
            {pending === "import" ? "Processing import..." : `Process Import (${changeCount} items)`}
          </button>
          <button type="button" onClick={clearFile} disabled={Boolean(pending)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Clear file</button>
        </div>}
      </div>}
    </section>}

    {result?.errors?.length > 0 && <IssueList title={`${result.errors.length} of ${result.total} rows need changes`} subtitle="Fix these rows in Excel, then choose the file again." items={result.errors} error/>}
    {result?.warnings?.length > 0 && <IssueList title={`${result.warnings.length} optional review notes`} subtitle="These notes do not block the import." items={result.warnings}/>}

    <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-bold text-[#7b2cbf] hover:underline"><ArrowLeft size={16}/>Back to products</Link>
  </div>;
}

function Summary({ label, value }) {
  return <div className="bg-white px-5 py-4"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-2xl font-black text-slate-900">{value || 0}</p></div>;
}

function IssueList({ title, subtitle, items, error = false }) {
  return <details open={error} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${error ? "border-red-200" : "border-amber-200"}`}>
    <summary className={`cursor-pointer list-none px-5 py-4 ${error ? "bg-red-50 text-red-900" : "bg-amber-50 text-amber-900"}`}><div className="flex items-center gap-3"><AlertCircle size={19}/><div><p className="text-sm font-extrabold">{title}</p><p className="mt-0.5 text-xs opacity-75">{subtitle}</p></div></div></summary>
    <ul className="max-h-72 divide-y divide-slate-100 overflow-auto px-5">{items.map(({ row, fields }) => <li key={row} className="py-3 text-sm text-slate-700"><strong>Row {row}</strong><span className="mx-2 text-slate-300">·</span>{Object.entries(fields).map(([key, message]) => `${key}: ${message}`).join(" ")}</li>)}</ul>
  </details>;
}
