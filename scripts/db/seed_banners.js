const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateBanners() {
  // Let's find real products in db
  const products = await prisma.product.findMany({
    where: { active: true },
    select: { id: true, name: true, slug: true },
    take: 4
  });

  console.log('Available products:', products);

  // We want 4 promotional banners in HOME_PROMO so there are 2 slides with 2 banners each!
  // Slide 1: Banner 1 (Dynapar / Pain relief) + Banner 3 (Moisturising Cream / Skincare)
  // Slide 2: Banner 2 (Friends Adult Diapers) + Banner 4 (Calcium / Nutrition or another health product)

  // First delete existing HOME_PROMO banners or update them
  await prisma.banner.deleteMany({
    where: { placement: 'HOME_PROMO' }
  });

  const p1 = products[0] || { slug: 'end2end-nutrition-calcium-vitamin-d3-60000iu-tablet-120s-prx-00093', name: 'Pain Relief Spray' };
  const p2 = products[1] || { slug: 'end2end-nutrition-calcium-vitamin-d3-60000iu-tablet-60s-prx-00096', name: 'Moisturising Cream' };
  const p3 = products[2] || { slug: 'corectia-xt-tablet-10s-prx-00133', name: 'Adult Diapers' };
  const p4 = products[3] || { slug: 'cartigen-forte-plus-tablet-10s-prx-00135', name: 'Healthcare Essentials' };

  await prisma.banner.createMany({
    data: [
      {
        title: 'All Day Re-Moisturising Cream',
        imageUrl: '/img/banner-3.png',
        linkUrl: `/products/${p2.slug}`,
        placement: 'HOME_PROMO',
        sortOrder: 0,
        active: true,
      },
      {
        title: 'Dynapar QPS Plus Pain Relief Spray',
        imageUrl: '/img/banner-1.png',
        linkUrl: `/products/${p1.slug}`,
        placement: 'HOME_PROMO',
        sortOrder: 1,
        active: true,
      },
      {
        title: 'Friends Premium Adult Dry Diaper Pants',
        imageUrl: '/img/banner-2.jpeg',
        linkUrl: `/products/${p3.slug}`,
        placement: 'HOME_PROMO',
        sortOrder: 2,
        active: true,
      },
      {
        title: 'Essential Health & Daily Wellness Care',
        imageUrl: '/img/why-substitute-hero.png',
        linkUrl: `/products/${p4.slug}`,
        placement: 'HOME_PROMO',
        sortOrder: 3,
        active: true,
      }
    ]
  });

  const allBanners = await prisma.banner.findMany({
    where: { placement: 'HOME_PROMO', active: true },
    orderBy: { sortOrder: 'asc' }
  });

  console.log('Updated banners:', allBanners);
}

updateBanners().catch(console.error).finally(() => prisma.$disconnect());
