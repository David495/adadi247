"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Search,
  ShoppingBag,
  Store,
  Utensils,
  CarFront,
  Shirt,
  Smartphone,
  Sparkles,
  House,
  HeartPulse,
  BriefcaseBusiness,
} from "lucide-react";
import { getOptimizedImageUrl } from "@/app/lib/image";
import { createClient } from "@/app/lib/supabase/client";
import ProductLikeButton from "./ProductLikeButton";
import ProductCardAddToCart from "./ProductCardAddToCart";

type Product = {
  id: string;
  product_key: string;
  name: string;
  price: number | string;
  image_url: string | null;
  category: string;
  seller_count: number;
  created_at: string;
};

type ProductCatalogProps = {
  initialProducts: Product[];
  initialHasMore: boolean;
  likedProductKeys: string[];
  isAuthenticated: boolean;
  loadError: string | null;
};


type CatalogCacheValue = { products: Product[]; hasMore: boolean; savedAt: number };

function catalogKey(search: string, category: string, offset: number) {
  return `catalog-v1:${search.toLowerCase()}:${category.toLowerCase()}:${offset}`;
}

function openCatalogDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("adadi-browser-cache", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("catalog")) {
        request.result.createObjectStore("catalog");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readCatalogCache(key: string): Promise<CatalogCacheValue | null> {
  try {
    const db = await openCatalogDb();
    const value = await new Promise<CatalogCacheValue | undefined>((resolve, reject) => {
      const request = db.transaction("catalog", "readonly").objectStore("catalog").get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return value && Date.now() - value.savedAt < 15 * 60 * 1000 ? value : null;
  } catch {
    return null;
  }
}

async function writeCatalogCache(key: string, products: Product[], hasMore: boolean) {
  try {
    const db = await openCatalogDb();
    await new Promise<void>((resolve, reject) => {
      const request = db.transaction("catalog", "readwrite").objectStore("catalog")
        .put({ products, hasMore, savedAt: Date.now() }, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
    db.close();
  } catch {
    // The catalogue remains functional when IndexedDB is unavailable.
  }
}

const PRODUCT_FIELDS =
  "id, product_key, name, price, image_url, category, seller_count, created_at";
const PAGE_SIZE = 24;

const CATEGORIES = [
  { name: "All", icon: ShoppingBag, value: "" },
  { name: "Food", icon: Utensils, value: "Food" },
  { name: "Transport", icon: CarFront, value: "Transport" },
  { name: "Fashion", icon: Shirt, value: "Fashion" },
  { name: "Electronics", icon: Smartphone, value: "Electronics" },
  { name: "Beauty", icon: Sparkles, value: "Beauty" },
  { name: "Home & Living", icon: House, value: "Home" },
  { name: "Health", icon: HeartPulse, value: "Health" },
  { name: "Services", icon: BriefcaseBusiness, value: "Services" },
];

export default function ProductCatalog({
  initialProducts,
  initialHasMore,
  likedProductKeys,
  isAuthenticated,
  loadError,
}: ProductCatalogProps) {
  const [products, setProducts] = useState(initialProducts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  async function fetchProducts(search: string, category: string, offset: number) {
    const supabase = createClient();
    let query = supabase
      .from("product_catalog")
      .select(PRODUCT_FIELDS)
      .order("created_at", { ascending: false });

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    if (category) {
      query = query.ilike("category", `%${category}%`);
    }

    return query.range(offset, offset + PAGE_SIZE);
  }


  useEffect(() => {
    if (initialProducts.length > 0) return;
    let cancelled = false;
    async function loadInitialCatalog() {
      const key = catalogKey("", "", 0);
      const cached = await readCatalogCache(key);
      if (cancelled) return;
      if (cached) {
        setProducts(cached.products);
        setHasMore(cached.hasMore);
        return;
      }
      setLoading(true);
      try {
        const { data, error } = await fetchProducts("", "", 0);
        if (error) throw error;
        const rows = (data ?? []) as Product[];
        const page = rows.slice(0, PAGE_SIZE);
        const more = rows.length > PAGE_SIZE;
        if (cancelled) return;
        setProducts(page);
        setHasMore(more);
        await writeCatalogCache(key, page, more);
      } catch (error) {
        console.error("INITIAL PRODUCT CATALOG ERROR:", error);
        if (!cancelled) setCatalogError("Could not load products. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadInitialCatalog();
    return () => { cancelled = true; };
  }, []);

  async function loadCatalog(nextSearch: string, nextCategory = activeCategory) {
    setCatalogError(null);
    const key = catalogKey(nextSearch, nextCategory, 0);
    const cached = await readCatalogCache(key);
    if (cached) {
      setProducts(cached.products);
      setHasMore(cached.hasMore);
      setActiveSearch(nextSearch);
      setActiveCategory(nextCategory);
      return;
    }
    setLoading(true);

    try {
      const { data, error } = await fetchProducts(nextSearch, nextCategory, 0);

      if (error) throw error;

      const rows = (data ?? []) as Product[];
      setProducts(rows.slice(0, PAGE_SIZE));
      setHasMore(rows.length > PAGE_SIZE);
      await writeCatalogCache(key, rows.slice(0, PAGE_SIZE), rows.length > PAGE_SIZE);
      setActiveSearch(nextSearch);
      setActiveCategory(nextCategory);
    } catch (error) {
      console.error("PRODUCT SEARCH ERROR:", error);
      setCatalogError("Couldn't load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadCatalog(searchQuery.trim(), activeCategory);
  }

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    setCatalogError(null);

    try {
      const offset = products.length;
      const pageKey = catalogKey(activeSearch, activeCategory, offset);
      const cachedPage = await readCatalogCache(pageKey);
      if (cachedPage) {
        setProducts((current) => [...current, ...cachedPage.products]);
        setHasMore(cachedPage.hasMore);
        return;
      }
      const { data, error } = await fetchProducts(
        activeSearch,
        activeCategory,
        offset
      );

      if (error) throw error;

      const rows = (data ?? []) as Product[];
      const page = rows.slice(0, PAGE_SIZE);
      const more = rows.length > PAGE_SIZE;
      await writeCatalogCache(catalogKey(activeSearch, activeCategory, products.length), page, more);
      setProducts((current) => [...current, ...page]);
      setHasMore(more);
    } catch (error) {
      console.error("LOAD MORE PRODUCTS ERROR:", error);
      setCatalogError("Couldn't load more products. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
            Products to explore
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {activeSearch
              ? `Search results for “${activeSearch}”`
              : "Discover what's available on ADADI"}
            {activeCategory ? ` · ${activeCategory}` : ""}
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:max-w-sm">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search products..."
              className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/10"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8B1E3F] px-4 text-sm font-bold text-white transition hover:bg-[#64152E] disabled:cursor-wait disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>
      </div>

      <div className="mb-7">
        <div
          aria-label="Browse product categories"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const selected = activeCategory === category.value;

            return (
              <button
                key={category.name}
                type="button"
                aria-pressed={selected}
                disabled={loading}
                onClick={() => void loadCatalog(activeSearch, category.value)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${
                  selected
                    ? "border-[#8B1E3F] bg-[#8B1E3F] text-white shadow-sm"
                    : "border-gray-200 bg-white text-gray-600 hover:border-[#8B1E3F]/40 hover:bg-[#8B1E3F]/5 hover:text-[#8B1E3F]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {catalogError && (
        <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {catalogError}
        </p>
      )}

      {loadError ? (
        <div className="rounded-2xl border border-red-200 bg-white px-6 py-14 text-center">
          <ShoppingBag className="mx-auto h-9 w-9 text-red-400" />
          <h3 className="mt-4 text-base font-semibold text-gray-900">
            Products are temporarily unavailable
          </h3>
          <p className="mt-2 text-sm text-gray-500">{loadError}</p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
            >
              <div className="aspect-square animate-pulse bg-gray-100" />
              <div className="space-y-3 p-3 sm:p-4">
                <div className="h-4 w-4/5 animate-pulse rounded bg-gray-100" />
                <div className="h-4 w-2/5 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-gray-300" />
          <h3 className="mt-4 text-base font-semibold text-gray-900">
            No products found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Try another product name or category.
          </p>
          {(activeSearch || activeCategory) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                void loadCatalog("", "");
              }}
              className="mt-5 rounded-lg bg-[#8B1E3F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#64152E]"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <article
                key={product.product_key}
                className="group relative min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#8B1E3F]/20 hover:shadow-lg"
              >
                <ProductLikeButton
                  productKey={product.product_key}
                  initialLiked={likedProductKeys.includes(product.product_key)}
                  isAuthenticated={isAuthenticated}
                />

                <Link
                  href={`/products/${product.id}`}
                  className="block"
                  aria-label={`View ${product.name}`}
                >
                  <div className="relative aspect-square overflow-hidden bg-[#F4F1EF]">
                    {product.image_url ? (
                      <img
                        src={getOptimizedImageUrl(product.image_url, {
                          width: 520,
                          height: 520,
                          quality: 70,
                        })}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ShoppingBag className="h-10 w-10 text-gray-300" />
                      </div>
                    )}
                    <span className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#8B1E3F] shadow-sm">
                      {product.category}
                    </span>
                  </div>

                  <div className="p-3 sm:p-4">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-gray-900 transition group-hover:text-[#8B1E3F] sm:text-[15px]">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-base font-extrabold text-[#8B1E3F] sm:text-lg">
                      From ₦{Number(product.price).toLocaleString("en-NG")}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-gray-500 sm:text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Store className="h-3.5 w-3.5 shrink-0" />
                        {product.seller_count}{" "}
                        {product.seller_count === 1 ? "seller" : "sellers"}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#8B1E3F]" />
                    </div>
                  </div>
                </Link>

                <ProductCardAddToCart
                  productKey={product.product_key}
                  productName={product.name}
                />
              </article>
            ))}
          </div>

          {hasMore && (
            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="rounded-xl border border-[#8B1E3F]/20 bg-white px-6 py-3 text-sm font-bold text-[#8B1E3F] transition hover:bg-[#8B1E3F] hover:text-white disabled:cursor-wait disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load more products"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
