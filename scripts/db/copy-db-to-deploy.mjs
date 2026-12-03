import { PrismaClient } from "@prisma/client";

const SOURCE_URL = process.env.SOURCE_DATABASE_URL;
const TARGET_URL = process.env.TARGET_DATABASE_URL;

if (!SOURCE_URL || !TARGET_URL) {
  console.error("SOURCE_DATABASE_URL and TARGET_DATABASE_URL are required");
  process.exit(1);
}

const source = new PrismaClient({ datasources: { db: { url: SOURCE_URL } } });
const target = new PrismaClient({ datasources: { db: { url: TARGET_URL } } });

// Parents first, children last
const TABLES = [
  "adminUser",
  "customer",
  "brand",
  "category",
  "storeSetting",
  "cmsEntry",
  "contactInquiry",
  "banner",
  "blog",
  "faq",
  "coupon",
  "googleAdsSetting",
  "passwordResetChallenge",
  "authSession",
  "subcategory",
  "product",
  "walletTransaction",
  "customerAddress",
  "productImage",
  "promotion",
  "prescription",
  "order",
  "orderItem",
];

// Children first for truncate
const TRUNCATE_SQL = `
TRUNCATE TABLE
  "OrderItem",
  "Order",
  "Prescription",
  "Promotion",
  "ProductImage",
  "CustomerAddress",
  "WalletTransaction",
  "Product",
  "Subcategory",
  "AuthSession",
  "PasswordResetChallenge",
  "GoogleAdsSetting",
  "Coupon",
  "Faq",
  "Blog",
  "Banner",
  "ContactInquiry",
  "CmsEntry",
  "StoreSetting",
  "Category",
  "Brand",
  "Customer",
  "AdminUser"
RESTART IDENTITY CASCADE;
`;

function serializeRows(rows) {
  return rows.map((row) => {
    const out = {};
    for (const [key, value] of Object.entries(row)) {
      if (value === null || value === undefined) {
        out[key] = value;
      } else if (typeof value === "object" && typeof value.toNumber === "function") {
        // Prisma.Decimal
        out[key] = value.toString();
      } else if (value instanceof Date) {
        out[key] = value;
      } else if (Array.isArray(value) || (typeof value === "object" && value.constructor === Object)) {
        out[key] = value;
      } else {
        out[key] = value;
      }
    }
    return out;
  });
}

async function copyTable(name) {
  const rows = await source[name].findMany();
  if (!rows.length) {
    console.log(`- ${name}: 0 rows`);
    return 0;
  }
  const data = serializeRows(rows);
  const chunkSize = 200;
  let inserted = 0;
  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    const result = await target[name].createMany({ data: chunk, skipDuplicates: true });
    inserted += result.count;
  }
  console.log(`- ${name}: ${rows.length} source -> ${inserted} inserted`);
  return inserted;
}

async function main() {
  console.log("Connecting...");
  await source.$connect();
  await target.$connect();

  console.log("Clearing target tables...");
  await target.$executeRawUnsafe(TRUNCATE_SQL);

  console.log("Copying data...");
  let total = 0;
  for (const table of TABLES) {
    total += await copyTable(table);
  }

  console.log(`\nDone. Total rows inserted: ${total}`);
}

main()
  .catch((error) => {
    console.error("\nCopy failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.allSettled([source.$disconnect(), target.$disconnect()]);
  });
