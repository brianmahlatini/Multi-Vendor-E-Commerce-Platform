import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 30;

export default async function OrdersPage() {
  const { userId } = await auth();
  if (!userId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold text-slate-900">Order history</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to view your orders.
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

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-slate-900">Order history</h1>
      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Order {order.id}</p>
                <p className="text-sm text-slate-500">
                  {order.createdAt.toDateString()}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase tracking-wide text-slate-600">
                {order.status}
              </span>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.product.name}</span>
                  <span>
                    {item.quantity} x{" "}
                    {formatCurrency(Number(item.unitPrice), order.currency)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 text-right text-base font-semibold text-slate-900">
              {formatCurrency(Number(order.total), order.currency)}
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
            No orders yet.
          </div>
        )}
      </div>
    </div>
  );
}
