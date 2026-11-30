import Link from "next/link";
import { Upload } from "lucide-react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getInventoryCounts } from "@/lib/adminInventory";
import { productListHref } from "@/lib/adminProductList";
import { isPendingCategory } from "@/lib/productWizard";
import PageHeader from "@/components/Admin/PageHeader";
import ProductTable from "@/components/Admin/ProductTable";
import PublishAllProducts from "@/components/Admin/PublishAllProducts";
import { deleteProduct, publishAllProducts, toggleProduct } from "../actions";

export const dynamic = "force-dynamic";

const pageSize = 25;
const filters = {
  all: {},
  published: { active: true },
  draft: { active: false },
  in_stock: { stock: { gt: 5 } },
  low_stock: { stock: { gt: 0, lte: 5 } },
  out_of_stock: { stock: 0 },
};
const categoryFields = { select: { name: true, slug: true } };

export default async function Products({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const filter = typeof params.filter === "string" && Object.hasOwn(filters, params.filter) ? params.filter : "all";
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const where = { ...filters[filter] };
  if (query) {
    // Prisma uses LIKE for contains. The search box treats %, _ and backslash as literal text.
    const contains = query.replace(/[\\%_]/g, "\\$&");
    const match = { contains, mode: "insensitive" };
    where.OR = [{ name: match }, { sku: match }, { brand: { name: match } }];
  }
  const [counts, matchingCount, rows] = await Promise.all([
    getInventoryCounts(),
    query ? db.product.count({ where }) : null,
    page > Math.floor(2147483647 / pageSize) ? [] : db.product.findMany({
      where,
      select: {
        id: true, name: true, slug: true, sku: true, imageUrl: true,
        active: true, stock: true, price: true, mrp: true,
        category: categoryFields, subcategory: categoryFields, brand: { select: { name: true } },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
  ]);
  const total = matchingCount ?? counts[filter];
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) redirect(productListHref(query, filter, pageCount));
  const products = rows.map(product => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku ?? "",
    imageUrl: product.imageUrl,
    brand: product.brand?.name || "",
    category: !product.category || isPendingCategory(product.category) ? "Pending review" : product.category.name,
    subcategory: isPendingCategory(product.subcategory) ? "Pending review" : product.subcategory?.name || "",
    price: product.price == null ? null : Number(product.price),
    mrp: product.mrp == null ? null : Number(product.mrp),
    stock: product.stock,
    active: product.active,
  }));

  return <section>
    <PageHeader
      title="Products"
      description="Search, publish and manage every product shown on the storefront."
      actionLabel="Add product"
      actionHref="/admin/products/new"
      secondaryAction={<>
        <Link href="/admin/products/import" className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-[#7b2cbf] hover:bg-violet-50">
          <Upload size={16} />Import Excel
        </Link>
        <PublishAllProducts action={publishAllProducts} draftCount={counts.draft} />
      </>}
    />
    <ProductTable products={products} counts={counts} total={total} page={page} pageCount={pageCount}
      filter={filter} query={query} deleteAction={deleteProduct} toggleAction={toggleProduct} />
  </section>;
}
