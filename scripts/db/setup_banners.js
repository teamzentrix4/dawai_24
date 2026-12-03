const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Find products matching the banner topics
  const prods = await prisma.product.findMany({
    where: { active: true },
    select: { id: true, name: true, slug: true, mrp: true, price: true },
    take: 6
  });
  console.log('PRODUCTS:', JSON.stringify(prods, null, 2));

  // Let's check existing banners
  const existingBanners = await prisma.banner.findMany();
  console.log('EXISTING BANNERS COUNT:', existingBanners.length);
}

main().catch(console.error).finally(() => prisma.$disconnect());
