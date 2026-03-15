"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

type FiltersProps = {
  categories: { id: string; name: string; slug: string }[];
  vendors: { id: string; name: string; slug: string }[];
};

export function Filters({ categories, vendors }: FiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("min") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max") ?? "");

  const category = searchParams.get("category") ?? "";
  const vendor = searchParams.get("vendor") ?? "";

  const buildQuery = useMemo(() => {
    return () => {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (category) params.set("category", category);
      if (vendor) params.set("vendor", vendor);
      if (minPrice) params.set("min", minPrice);
      if (maxPrice) params.set("max", maxPrice);
      router.push(`/products?${params.toString()}`);
    };
  }, [search, category, vendor, minPrice, maxPrice, router]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-800">Filters</h3>
      <div className="mt-4 grid gap-3 text-sm">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products"
          className="rounded-xl border border-slate-200 px-3 py-2"
        />
        <select
          value={category}
          onChange={(event) =>
            router.push(
              `/products?${new URLSearchParams({
                q: search,
                category: event.target.value,
                vendor,
                min: minPrice,
                max: maxPrice,
              }).toString()}`
            )
          }
          className="rounded-xl border border-slate-200 px-3 py-2"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={vendor}
          onChange={(event) =>
            router.push(
              `/products?${new URLSearchParams({
                q: search,
                category,
                vendor: event.target.value,
                min: minPrice,
                max: maxPrice,
              }).toString()}`
            )
          }
          className="rounded-xl border border-slate-200 px-3 py-2"
        >
          <option value="">All vendors</option>
          {vendors.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="Min price"
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Max price"
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
        </div>
        <button
          onClick={buildQuery}
          className="rounded-xl bg-slate-900 px-3 py-2 font-semibold text-white"
        >
          Apply filters
        </button>
      </div>
    </div>
  );
}