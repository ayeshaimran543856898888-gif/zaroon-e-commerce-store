import { useEffect, useLayoutEffect } from "react";

/**
 * Client-side product fetch cache & in-flight request deduplicator.
 * Prevents duplicate concurrent requests (e.g. React StrictMode double-mount)
 * and serves cached collection responses immediately across navigation and reloads.
 */

const FRESH_TTL_MS = 60_000;
const STALE_TTL_MS = 300_000;
const STORAGE_PREFIX = "zaroon-products-cache:";
const responseCache = new Map();
const inflightRequests = new Map();

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function readStorageCache(url) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== "number" || !parsed.data) {
      return null;
    }
    if (Date.now() - parsed.timestamp >= STALE_TTL_MS) {
      window.sessionStorage.removeItem(`${STORAGE_PREFIX}${url}`);
      return null;
    }
    responseCache.set(url, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeStorageCache(url, entry) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${url}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getMemoryCachedProducts(url) {
  const entry = responseCache.get(url);
  if (!entry) return null;
  const age = Date.now() - entry.timestamp;
  if (age >= STALE_TTL_MS) {
    responseCache.delete(url);
    return null;
  }
  return { data: entry.data, isFresh: age < FRESH_TTL_MS };
}

export function getCachedProducts(url) {
  const entry = responseCache.get(url) ?? readStorageCache(url);
  if (!entry) return null;
  const age = Date.now() - entry.timestamp;
  if (age >= STALE_TTL_MS) {
    responseCache.delete(url);
    return null;
  }
  return { data: entry.data, isFresh: age < FRESH_TTL_MS };
}

export async function fetchProductsCached(url) {
  const cached = getCachedProducts(url);

  if (cached?.isFresh) {
    return cached.data;
  }

  if (inflightRequests.has(url)) {
    return inflightRequests.get(url);
  }

  const requestPromise = (async () => {
    try {
      const res = await fetch(url, { cache: "default" });
      const data = await res.json();

      if (!res.ok) {
        const err = new Error(
          data?.error || data?.message || "Products load nahi hue",
        );
        err.data = data;
        throw err;
      }

      const entry = { data, timestamp: Date.now() };
      responseCache.set(url, entry);
      writeStorageCache(url, entry);
      return data;
    } finally {
      inflightRequests.delete(url);
    }
  })();

  inflightRequests.set(url, requestPromise);
  return requestPromise;
}
