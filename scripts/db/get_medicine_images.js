const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const prods = await prisma.product.findMany({
    take: 5,
    include: { images: true }
  });
  console.log('PRODUCTS:', JSON.stringify(prods, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
