import { getCategories, getProducts, getVendors } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { Filters } from "@/components/Filters";

export const revalidate = 60;

type ProductsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolved = await searchParams;
  const [categories, vendors] = await Promise.all([
    getCategories(),
    getVendors(),
  ]);

  const search = typeof resolved.q === "string" ? resolved.q : undefined;
  const category =
    typeof resolved.category === "string" ? resolved.category : undefined;
  const vendor =
    typeof resolved.vendor === "string" ? resolved.vendor : undefined;
  const minPrice =
    typeof resolved.min === "string" ? Number(resolved.min) : undefined;
  const maxPrice =
    typeof resolved.max === "string" ? Number(resolved.max) : undefined;

  const products = await getProducts({
    search,
    category,
    vendor,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <Filters categories={categories} vendors={vendors} />
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Catalog</h1>
          <p className="mt-2 text-sm text-slate-500">
            {products.length} products matched your filters.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={{
                  ...product,
                  price: Number(product.price),
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
