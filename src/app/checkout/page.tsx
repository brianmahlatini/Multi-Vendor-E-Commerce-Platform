"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useCartStore } from "@/store/cart";
import { formatCurrency } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useUser();
  const { items, total, clear } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });

    if (response.status === 401) {
      setLoading(false);
      router.push("/sign-in");
      return;
    }

    const data = await response.json().catch(() => null);
    if (data?.url) {
      clear();
      if (data.url.startsWith("http")) {
        window.location.href = data.url;
        return;
      }
      router.push(data.url);
      return;
    }

    setError(data?.error ?? "Checkout failed. Please try again.");
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold text-slate-900">
          Sign in to continue
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          You need an account to complete checkout and view order history.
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-slate-900">Checkout</h1>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">Your cart is empty.</p>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-slate-500">Qty {item.quantity}</p>
                </div>
                <p className="text-slate-700">
                  {formatCurrency(item.price * item.quantity, item.currency)}
                </p>
              </div>
            ))}
            <div className="border-t border-slate-200 pt-4 text-base font-semibold text-slate-900">
              Total {formatCurrency(total())}
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="mt-4 w-full rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Redirecting..." : "Pay with Stripe"}
            </button>
            {error ? (
              <p className="text-sm text-rose-600">{error}</p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
