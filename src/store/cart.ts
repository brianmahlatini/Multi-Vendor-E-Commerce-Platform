"use client";

import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  currency: string;
  image?: string;
  vendorName?: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  updateQuantity: (id: string, quantity: number) => void;
  total: () => number;
};

export const useCartStore = create<CartState>()(
  devtools(
    persist(
      (set, get) => ({
        items: [],
        addItem: (item) =>
          set((state) => {
            const existing = state.items.find((i) => i.id === item.id);
            if (existing) {
              return {
                items: state.items.map((i) =>
                  i.id === item.id
                    ? { ...i, quantity: i.quantity + item.quantity }
                    : i
                ),
              };
            }
            return { items: [...state.items, item] };
          }),
        removeItem: (id) =>
          set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
        clear: () => set({ items: [] }),
        updateQuantity: (id, quantity) =>
          set((state) => ({
            items: state.items.map((item) =>
              item.id === id
                ? { ...item, quantity: Math.max(1, quantity) }
                : item
            ),
          })),
        total: () =>
          get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      }),
      { name: "mv-cart" }
    )
  )
);