"use client";

import { useCartStore } from "@/store/cart";
import { formatCurrency } from "@/lib/utils";

type AddToCartButtonProps = {
  id: string;
  name: string;
  price: number;
  currency: string;
  image?: string;
  vendorName?: string;
};

export function AddToCartButton(props: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <button
      type="button"
      onClick={() => addItem({ ...props, quantity: 1 })}
      className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
    >
      Add to cart {formatCurrency(props.price, props.currency)}
    </button>
  );
}