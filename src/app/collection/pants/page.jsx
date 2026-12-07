"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Grid2X2, Grip } from "lucide-react";
import {
  fetchProductsCached,
  getCachedProducts,
  getMemoryCachedProducts,
  useIsomorphicLayoutEffect,
} from "@/lib/productFetch";

const formatPrice = (n) =>
  `Rs.${Number(n || 0).toLocaleString("en-PK")}`;

function ProductCard({ product }) {
  const image = product.image?.startsWith("/")
    ? product.image
    : `/${product.image}`;

  const href = `/products/${product.slug}`;

  return (
    <div className="group relative flex flex-col p-2">
      <Link
        href={href}
        aria-label={product.name}
        className="relative block aspect-[3/4] overflow-hidden bg-neutral-100"
      >
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <Link href={href} className="mt-4 block text-center">
        <h2 className="text-sm text-neutral-800 hover:underline">
          {product.name}
        </h2>

        <p className="mt-1 text-sm font-semibold text-black">
          {formatPrice(product.price)}{" "}
          {product.mrp > product.price && (
            <span className="font-normal text-neutral-400 line-through">
              {formatPrice(product.mrp)}
            </span>
          )}
        </p>
      </Link>
    </div>
  );
}

const PANTS_PRODUCTS_URL = "/api/products?category=Pants&active=true&limit=200";

export default function PantsPage() {
  const initialCached = getMemoryCachedProducts(PANTS_PRODUCTS_URL);
  const [products, setProducts] = useState(() =>
    initialCached ? initialCached.data.products || [] : []
  );
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(!initialCached);
  const [cacheChecked, setCacheChecked] = useState(Boolean(initialCached));
  const [error, setError] = useState("");

  useIsomorphicLayoutEffect(() => {
    const cached = getCachedProducts(PANTS_PRODUCTS_URL);
    setCacheChecked(true);
    if (cached) {
      setProducts(cached.data.products || []);
      setLoading(false);
      if (cached.isFresh) return;
    }

    let cancelled = false;
    async function loadProducts() {
      try {
        if (!cached) setLoading(true);
        setError("");

        const data = await fetchProductsCached(PANTS_PRODUCTS_URL);
        if (cancelled) return;

        setProducts(data.products || []);
      } catch (err) {
        if (!cancelled && !cached) {
          setError(err.message || "Products load nahi hue");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted = useMemo(() => {
    const list = [...products];

    if (sort === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, sort]);

  return (
    <main className="min-h-screen bg-white pt-5">
      <div className="flex items-center justify-end gap-6 px-6 py-6 md:px-12">
        <span className="text-sm text-gray-700">
          {loading ? "Loading..." : `${sorted.length} items`}
        </span>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none"
        >
          <option value="default">Sort</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>

        <Grid2X2 size={18} strokeWidth={1.5} />
        <Grip size={18} strokeWidth={1.5} />
      </div>

      {loading && cacheChecked && (
        <div className="flex min-h-[340px] items-center justify-center">
          <p className="text-sm text-gray-500">Loading Pants products...</p>
        </div>
      )}

      {!loading && error && (
        <div className="flex min-h-[340px] items-center justify-center px-4 text-center">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {!loading && !error && sorted.length === 0 && (
        <div className="flex min-h-[340px] flex-col items-center justify-center px-4 text-center">
          <h1 className="text-2xl font-semibold text-black md:text-3xl">
            No products found.
          </h1>

          <p className="mt-6 text-sm text-gray-700">
            Admin panel mein Pants category ke active products add karein.
          </p>
        </div>
      )}

      {!loading && !error && sorted.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-12 md:px-12">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {sorted.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}