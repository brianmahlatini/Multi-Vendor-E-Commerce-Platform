import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const vendors = [
  {
    name: "Nova Goods",
    slug: "nova-goods",
    description: "Design-forward essentials for modern living.",
  },
  {
    name: "Orbit Atelier",
    slug: "orbit-atelier",
    description: "Crafted pieces from independent makers.",
  },
];

const categories = [
  { name: "Home", slug: "home" },
  { name: "Fashion", slug: "fashion" },
  { name: "Electronics", slug: "electronics" },
];

const products = [
  {
    name: "Modular Desk Lamp",
    slug: "modular-desk-lamp",
    description: "Adjustable lighting with minimal footprint.",
    price: 129,
    categorySlug: "home",
    vendorSlug: "nova-goods",
    images: [
      "https://images.unsplash.com/photo-1481277542470-605612bd2d61",
    ],
    tags: ["lighting", "home"],
  },
  {
    name: "Canvas Weekender",
    slug: "canvas-weekender",
    description: "Durable bag built for long weekends and short flights.",
    price: 189,
    categorySlug: "fashion",
    vendorSlug: "orbit-atelier",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    ],
    tags: ["bags", "travel"],
  },
  {
    name: "Wireless Studio Headphones",
    slug: "wireless-studio-headphones",
    description: "Neutral sound profile with long battery life.",
    price: 249,
    categorySlug: "electronics",
    vendorSlug: "nova-goods",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    ],
    tags: ["audio"],
  },
  {
    name: "Ceramic Pour Over Set",
    slug: "ceramic-pour-over-set",
    description: "Pour over kit for slow mornings.",
    price: 79,
    categorySlug: "home",
    vendorSlug: "orbit-atelier",
    images: [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93",
    ],
    tags: ["coffee", "kitchen"],
  },
];

async function main() {
  const existing = await prisma.category.findFirst();
  if (existing) {
    return;
  }

  const createdCategories = await prisma.category.createMany({
    data: categories,
  });

  const createdVendors = await Promise.all(
    vendors.map((vendor) =>
      prisma.vendor.create({
        data: {
          ...vendor,
          user: {
            create: {
              id: `seed-${vendor.slug}`,
              email: `${vendor.slug}@example.com`,
              name: vendor.name,
              role: "VENDOR",
            },
          },
        },
      })
    )
  );

  const categoryMap = await prisma.category.findMany();
  const vendorMap = createdVendors;

  for (const product of products) {
    const category = categoryMap.find(
      (item) => item.slug === product.categorySlug
    );
    const vendor = vendorMap.find((item) => item.slug === product.vendorSlug);

    if (!category || !vendor) continue;

    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        currency: "USD",
        inventory: 24,
        tags: product.tags,
        categoryId: category.id,
        vendorId: vendor.id,
        images: {
          create: product.images.map((url, index) => ({
            url,
            alt: product.name,
            position: index,
          })),
        },
      },
    });
  }

  await prisma.order.create({
    data: {
      user: {
        create: {
          id: "seed-customer",
          email: "customer@example.com",
          name: "Seed Customer",
          role: "CUSTOMER",
        },
      },
      total: 129,
      status: "PAID",
      currency: "USD",
      items: {
        create: [],
      },
    },
  });

  await prisma.$disconnect();
  console.log("Seed complete");
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
