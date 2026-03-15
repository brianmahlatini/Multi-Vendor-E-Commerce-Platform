import Link from "next/link";
import { getCategories, getFeaturedProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

export default async function Home() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getFeaturedProducts(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white/80 p-10 shadow-sm md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
            Multi-vendor platform
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
            Build once, scale across vendors, categories, and regions.
          </h1>
          <p className="mt-4 text-base text-slate-600">
            Server-rendered catalog, advanced filters, Stripe checkout, and
            vendor dashboards. Everything optimized for performance and SEO.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Explore catalog
            </Link>
            <Link
              href="/vendor"
              className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Vendor dashboard
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4 text-sm text-slate-500">
            <div>
              <p className="text-xl font-semibold text-slate-900">SSR</p>
              <p>Fast catalog pages</p>
            </div>
            <div>
              <p className="text-xl font-semibold text-slate-900">SEO</p>
              <p>Metadata & OG ready</p>
            </div>
            <div>
              <p className="text-xl font-semibold text-slate-900">Caching</p>
              <p>60s revalidation</p>
            </div>
          </div>
        </div>
        <div className="grid gap-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Category coverage
            </h3>
            <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-wider text-slate-500">
              {categories.map((category) => (
                <span
                  key={category.id}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1"
                >
                  {category.name}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white">
            <h3 className="text-lg font-semibold">Recommendations</h3>
            <p className="mt-2 text-sm text-slate-200">
              Personalized sets based on category, vendor performance, and
              conversion signals.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">
            Featured products
          </h2>
          <Link href="/products" className="text-sm text-slate-500">
            View all
          </Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
      </section>
    </div>
  );
}