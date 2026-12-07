"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ShoppingBag } from "lucide-react";
import {
  fetchProductsCached,
  getCachedProducts,
  getMemoryCachedProducts,
  useIsomorphicLayoutEffect,
} from "@/lib/productFetch";

gsap.registerPlugin(useGSAP);

const formatPrice = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

function ProductCard({ product }) {
  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || 0);
  const discount =
    mrp > price ? Math.round((1 - price / mrp) * 100) : 0;

  const href = `/products/${product.slug}`;

  return (
    <div className="product-card group relative flex flex-col border border-transparent p-2 transition-all duration-300 hover:border-black/20">
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
        <Link
          href={href}
          aria-label={product.name}
          className="absolute inset-0 z-[5]"
        />

        {discount > 0 && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 bg-black px-3 py-1 text-xs font-medium text-white">
            {discount}% OFF
          </span>
        )}

        {product.image && (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="pointer-events-none object-cover transition-all duration-500 group-hover:scale-105"
          />
        )}

        <Link
          href={href}
          className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-black px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition-transform duration-300 md:translate-y-full md:group-hover:translate-y-0"
        >
          Add to Basket
          <ShoppingBag className="h-4 w-4" />
        </Link>
      </div>

      <Link href={href} className="mt-4 block text-center">
        <h3 className="text-sm text-neutral-800 hover:underline">
          {product.name}
        </h3>

        <p className="mt-1 text-sm font-semibold text-black">
          {formatPrice(price)}{" "}
          {mrp > price && (
            <span className="font-normal text-neutral-400 line-through">
              {formatPrice(mrp)}
            </span>
          )}
        </p>
      </Link>
    </div>
  );
}

const ACCESSORIES_PRODUCTS_URL = "/api/products?category=Accessories&active=true&limit=200";

export default function AccessoriesPage() {
  const initialCached = getMemoryCachedProducts(ACCESSORIES_PRODUCTS_URL);
  const [sort, setSort] = useState("default");
  const [products, setProducts] = useState(() =>
    initialCached ? initialCached.data.products || [] : []
  );
  const [loading, setLoading] = useState(!initialCached);
  const [cacheChecked, setCacheChecked] = useState(Boolean(initialCached));
  const [error, setError] = useState("");
  const container = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const cached = getCachedProducts(ACCESSORIES_PRODUCTS_URL);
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

        const data = await fetchProductsCached(ACCESSORIES_PRODUCTS_URL);
        if (cancelled) return;

        setProducts(data.products || []);
      } catch (err) {
        if (!cancelled && !cached) {
          setError(err.message || "Products load nahi ho sake.");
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
      list.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return list;
  }, [products, sort]);

  useGSAP(
    () => {
      if (!loading && sorted.length > 0) {
        gsap.fromTo(
          ".product-card",
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "all",
          }
        );
      }
    },
    { scope: container, dependencies: [loading, sort, sorted.length] }
  );

  return (
    <div
      ref={container}
      className="min-h-screen bg-white text-neutral-900"
    >
      <div className="mx-auto max-w-7xl px-6 pt-12 text-center">
        <h1 className="font-serif text-4xl tracking-wide">
          ACCESSORIES
        </h1>

        <p className="mt-3 text-sm text-neutral-500">
          Discover our latest accessories collection.
        </p>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between text-sm">
          <span className="text-neutral-600">
            {loading ? "Loading..." : `${sorted.length} items`}
          </span>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-neutral-300 bg-white px-3 py-2 text-neutral-900 outline-none"
          >
            <option value="default">Sort</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          cacheChecked ? (
            <p className="py-12 text-center text-sm text-neutral-500">
              Loading accessories...
            </p>
          ) : null
        ) : error ? (
          <p className="py-12 text-center text-sm text-red-600">
            {error}
          </p>
        ) : sorted.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">
            No accessories found.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {sorted.map((product) => (
              <ProductCard
                key={product._id || product.slug}
                product={product}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}