import { unstable_cache as cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ProductFilters = {
  search?: string;
  category?: string;
  vendor?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
};

export const getCategories = cache(
  async () => {
    return prisma.category.findMany({ orderBy: { name: "asc" } });
  },
  ["categories"],
  { revalidate: 60 }
);

export const getVendors = cache(
  async () => {
    return prisma.vendor.findMany({ orderBy: { name: "asc" } });
  },
  ["vendors"],
  { revalidate: 60 }
);

export const getFeaturedProducts = cache(
  async () => {
    return prisma.product.findMany({
      where: { status: "ACTIVE" },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { images: true, vendor: true, category: true },
    });
  },
  ["featured-products"],
  { revalidate: 60 }
);

export async function getProducts(filters: ProductFilters) {
  const where = {
    status: "ACTIVE" as const,
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" } },
            { description: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(filters.category
      ? { category: { slug: filters.category } }
      : {}),
    ...(filters.vendor ? { vendor: { slug: filters.vendor } } : {}),
    ...(filters.minPrice || filters.maxPrice
      ? {
          price: {
            ...(filters.minPrice ? { gte: filters.minPrice } : {}),
            ...(filters.maxPrice ? { lte: filters.maxPrice } : {}),
          },
        }
      : {}),
    ...(filters.tags && filters.tags.length
      ? { tags: { hasSome: filters.tags } }
      : {}),
  };

  return prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { images: true, vendor: true, category: true },
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: { images: true, vendor: true, category: true },
  });
}

export async function getRecommendations(categoryId?: string, excludeId?: string) {
  return prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(categoryId ? { categoryId } : {}),
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
    take: 4,
    orderBy: { createdAt: "desc" },
    include: { images: true, vendor: true, category: true },
  });
}