import { db } from "@/lib/db";
import { publicProductFilter } from "@/lib/productWizard";

export function mapProduct(p) {
  const { sourceUrl, categorySourceUrl, ...publicProduct } = p;
  return {
    ...publicProduct,
    mrp: Number(p.mrp),
    price: Number(p.price),
    discount: p.discount != null ? Number(p.discount) : Number(p.mrp) > 0 ? Math.round((1 - Number(p.price) / Number(p.mrp)) * 100) : 0,
    prescription: p.prescriptionRequired,
    brand: p.brand?.name || "",
    category: p.category?.slug || "",
    subcategory: p.subcategory?.slug || "",
    image: p.imageUrl || p.images?.[0]?.url || "",
    rating: 0,
    reviews: 0,
    promotions: (p.promotions || []).map(({ id, name, badge, description }) => ({ id, name, badge, description })),
    details: [["Brand", p.brand?.name || ""], ["Pack size", p.pack || ""], ["Category", p.category?.name || ""], ["Prescription", p.prescriptionRequired ? "Required" : "Not required"]],
  };
}

const productInclude = () => {
  const now = new Date();
  return {
    brand: true,
    category: true,
    subcategory: true,
    images: { orderBy: { sortOrder: "asc" } },
    promotions: {
      where: {
        active: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: { createdAt: "desc" },
    },
  };
};
export async function getActiveProducts(where = {}) {
  const rows = await db.product.findMany({ where: { AND: [publicProductFilter, where] }, include: productInclude(), orderBy: { createdAt: "desc" } });
  const now = new Date();
  const globalPromotions = await db.promotion.findMany({
    where: { productId: null, active: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => mapProduct({ ...row, promotions: [...row.promotions, ...globalPromotions] }));
}
export async function getActiveProduct(slug) {
  const row = await db.product.findFirst({ where: { ...publicProductFilter, slug }, include: productInclude() });
  if (!row) return null;
  const now = new Date();
  const globalPromotions = await db.promotion.findMany({
    where: { productId: null, active: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] },
    orderBy: { createdAt: "desc" },
  });
  return mapProduct({ ...row, promotions: [...row.promotions, ...globalPromotions] });
}
