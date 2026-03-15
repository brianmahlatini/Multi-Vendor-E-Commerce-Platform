import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

type ProductCardProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    currency: string;
    images: { url: string; alt: string | null }[];
    vendor: { name: string };
  };
};

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            No image
          </div>
        )}
      </div>
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{product.vendor.name}</span>
        <span>{formatCurrency(product.price, product.currency)}</span>
      </div>
      <h3 className="mt-2 text-base font-semibold text-slate-900">
        {product.name}
      </h3>
    </Link>
  );
}