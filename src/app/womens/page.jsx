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

const getDiscount = (price, mrp) =>
  mrp > 0 ? Math.round((1 - price / mrp) * 100) : 0;

const formatPrice = (n) =>
  `Rs.${Number(n || 0).toLocaleString("en-PK")}`;

function ProductCard({ product }) {
  const [size, setSize] = useState("M");
  const [showSizes, setShowSizes] = useState(false);

  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : ["S", "M", "L", "XL"];

  const productId = String(product._id || product.id);
  const href = `/products/${product.slug}`;

  const handleAdd = () => {
    const key = "zaroon-cart";
    const cart = JSON.parse(localStorage.getItem(key) || "[]");

    const existing = cart.find(
      (item) =>
        String(item._id || item.id) === productId &&
        item.size === size,
    );

    if (existing) {
      existing.qty = Math.min(10, (existing.qty || 1) + 1);
    } else {
      cart.push({
        _id: productId,
        id: productId,
        slug: product.slug || "",
        name: product.name,
        image: product.image,
        price: product.price,
        mrp: product.mrp,
        size,
        qty: 1,
      });
    }

    localStorage.setItem(key, JSON.stringify(cart));
    window.location.href = "/checkout";
  };

  return (
    <div className="product-card group flex flex-col">
      <div className="relative aspect-3/4 overflow-hidden bg-neutral-100">
        <Link
          href={href}
          aria-label={product.name}
          className="absolute inset-0 z-[1]"
        />

        <span className="absolute left-3 top-3 z-10 bg-black px-3 py-1 text-xs font-medium text-white">
          {getDiscount(product.price, product.mrp)}% OFF
        </span>

        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className={`pointer-events-none object-cover transition-all duration-700 group-hover:scale-105 ${
            product.hoverImage ? "group-hover:opacity-0" : ""
          }`}
        />

        {product.hoverImage && (
          <Image
            src={product.hoverImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="pointer-events-none object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
          />
        )}

        <button
          type="button"
          onClick={() => setShowSizes(!showSizes)}
          className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-white px-4 py-3 text-xs font-bold uppercase tracking-widest text-black transition-transform duration-300 md:translate-y-full md:group-hover:translate-y-0"
        >
          Add to Basket
          <ShoppingBag className="ml-2 h-4 w-4" />
        </button>
      </div>

      {showSizes && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                  size === s
                    ? "bg-[#2b2320] text-white border-[#2b2320]"
                    : "border-neutral-300 hover:border-black"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="min-h-[38px] rounded bg-[#2b2320] px-4 py-2 text-xs uppercase tracking-wider text-white transition-colors hover:bg-black"
          >
            Confirm
          </button>
        </div>
      )}

      <Link href={href} className="mt-4 block text-center">
        <h3 className="text-sm text-neutral-800">{product.name}</h3>

        <p className="mt-1 text-sm font-semibold text-black">
          {formatPrice(product.price)}{" "}
          <span className="font-normal text-neutral-400 line-through">
            {formatPrice(product.mrp)}
          </span>
        </p>
      </Link>
    </div>
  );
}

const WOMENS_PRODUCTS_URL = "/api/products?gender=women&active=true&limit=200";
const normalizeWomenProducts = (list) =>
  (list || []).map((product) => ({ ...product, id: product.id || product._id }));

export default function WomensPage() {
  const initialCached = getMemoryCachedProducts(WOMENS_PRODUCTS_URL);
  const [sort, setSort] = useState("default");
  const [womenProducts, setWomenProducts] = useState(() =>
    initialCached ? normalizeWomenProducts(initialCached.data.products) : [],
  );
  const [loading, setLoading] = useState(!initialCached);
  const [cacheChecked, setCacheChecked] = useState(Boolean(initialCached));
  const [error, setError] = useState("");
  const container = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const cached = getCachedProducts(WOMENS_PRODUCTS_URL);
    setCacheChecked(true);
    if (cached) {
      setWomenProducts(normalizeWomenProducts(cached.data.products));
      setLoading(false);
      if (cached.isFresh) return;
    }

    let cancelled = false;
    const loadProducts = async () => {
      try {
        if (!cached) setLoading(true);
        setError("");

        const data = await fetchProductsCached(WOMENS_PRODUCTS_URL);
        if (cancelled) return;

        setWomenProducts(normalizeWomenProducts(data.products));
      } catch (err) {
        if (!cancelled && !cached) {
          setError(err.message || "Products load nahi hue");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted = useMemo(() => {
    const list = [...womenProducts];

    if (sort === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [sort, womenProducts]);

  useGSAP(
    () => {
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
        },
      );
    },
    { scope: container, dependencies: [sort, womenProducts] },
  );

  return (
    <main className="min-h-screen bg-white">
      <section
        ref={container}
        className="mx-auto max-w-7xl px-6 py-10"
      >
        <div className="mb-8 flex items-center justify-between text-sm">
          <span className="text-neutral-600">{sorted.length} items</span>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-neutral-300 bg-white px-3 py-2 outline-none"
          >
            <option value="default">Sort</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {loading && cacheChecked && (
          <p className="col-span-full text-center">
            Products load ho rahe hain...
          </p>
        )}

        {error && (
          <p className="col-span-full text-center text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && sorted.length === 0 && (
          <p className="col-span-full text-center">
            Abhi koi product available nahi hai.
          </p>
        )}

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {sorted.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}