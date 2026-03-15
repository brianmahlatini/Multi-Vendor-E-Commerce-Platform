import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 30;

export default async function VendorPage() {
  const { userId } = await auth();
  if (!userId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold text-slate-900">
          Vendor dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to manage your storefront.
        </p>
        <Link
          href="/sign-in"
          className="mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const vendor = await prisma.vendor.findUnique({
    where: { userId },
    include: { products: { include: { orderItems: true } } },
  });

  if (!vendor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold text-slate-900">
          Vendor dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          You do not have a vendor profile yet. Create one in the database or
          run the seed script.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-flex rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
        >
          View catalog
        </Link>
      </div>
    );
  }

  const productCount = vendor.products.length;
  const revenue = vendor.products
    .flatMap((product) => product.orderItems)
    .reduce((sum, item) => sum + Number(item.total), 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-slate-900">
        {vendor.name} dashboard
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Storefront performance and product inventory.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Products</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {productCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {formatCurrency(revenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Status</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">Live</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Inventory</h2>
        <div className="mt-4 space-y-3 text-sm text-slate-600">
          {vendor.products.map((product) => (
            <div key={product.id} className="flex justify-between">
              <span>{product.name}</span>
              <span>Stock {product.inventory}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
