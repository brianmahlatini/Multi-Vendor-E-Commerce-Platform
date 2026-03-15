import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductCard } from "@/components/ProductCard";
import { getProductBySlug, getRecommendations } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 60;

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const resolved = await params;
  const product = await getProductBySlug(resolved.id);
  if (!product) return notFound();

  const recommendations = await getRecommendations(
    product.categoryId,
    product.id
  );

  const hero = product.images[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
            {hero ? (
              <Image
                src={hero.url}
                alt={hero.alt ?? product.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                No image
              </div>
            )}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {product.images.slice(1, 4).map((image) => (
              <div
                key={image.id}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100"
              >
                <Image
                  src={image.url}
                  alt={image.alt ?? product.name}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            {product.vendor.name}
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">
            {product.name}
          </h1>
          <p className="mt-4 text-base text-slate-600">{product.description}</p>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-2xl font-semibold text-slate-900">
              {formatCurrency(Number(product.price), product.currency)}
            </span>
            <AddToCartButton
              id={product.id}
              name={product.name}
              price={Number(product.price)}
              currency={product.currency}
              image={hero?.url}
              vendorName={product.vendor.name}
            />
          </div>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p>Ships from {product.vendor.name} within 2-3 business days.</p>
            <p className="mt-2">Inventory: {product.inventory} in stock.</p>
          </div>
          <Link
            href="/products"
            className="mt-6 inline-flex text-sm text-slate-500"
          >
            Back to catalog
          </Link>
        </div>
      </div>

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">
            Recommended for you
          </h2>
          <Link href="/products" className="text-sm text-slate-500">
            Browse more
          </Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {recommendations.map((item) => (
            <ProductCard
              key={item.id}
              product={{
                ...item,
                price: Number(item.price),
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
