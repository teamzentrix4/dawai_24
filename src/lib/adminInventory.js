import "server-only";
import { db } from "@/lib/db";

export async function getInventoryCounts() {
  const [counts] = await db.$queryRaw`
    SELECT count(*)::int AS "all",
           (count(*) FILTER (WHERE active))::int AS published,
           (count(*) FILTER (WHERE NOT active))::int AS draft,
           (count(*) FILTER (WHERE stock > 5))::int AS in_stock,
           (count(*) FILTER (WHERE stock BETWEEN 1 AND 5))::int AS low_stock,
           (count(*) FILTER (WHERE stock = 0))::int AS out_of_stock
    FROM "Product"
  `;
  return counts;
}
