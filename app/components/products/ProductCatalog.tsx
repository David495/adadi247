"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, Search, ShoppingBag, Store } from "lucide-react";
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
  userId: string | null;
  loadError: string | null;
};

const PRODUCT_FIELDS =
  "id, product_key, name, price, image_url, category, seller_count, created_at";
const PAGE_SIZE = 24;

export default function ProductCatalog({
  initialProducts,
  initialHasMore,
  likedProductKeys,
  isAuthenticated,
  userId,
  loadError,
}: ProductCatalogProps) {
  const [products, setProducts] = useState(initialProducts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  async function fetchProducts(search: string, offset: number) {
    const supabase = createClient();
    let query = supabase
      .from("product_catalog")
      .select(PRODUCT_FIELDS)
      .order("created_at", { ascending: false });

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    return query.range(offset, offset + PAGE_SIZE);
  }

  async function loadCatalog(nextSearch: string) {
    setLoading(true);
    setCatalogError(null);

    try {
      const { data, error } = await fetchProducts(nextSearch, 0);

      if (error) throw error;

      const rows = (data ?? []) as Product[];
      setProducts(rows.slice(0, PAGE_SIZE));
      setHasMore(rows.length > PAGE_SIZE);
      setActiveSearch(nextSearch);
    } catch (error) {
      console.error("PRODUCT SEARCH ERROR:", error);
      setCatalogError("Search couldn't be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadCatalog(searchQuery.trim());
  }

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    setCatalogError(null);

    try {
      const { data, error } = await fetchProducts(activeSearch, products.length);

      if (error) throw error;

      const rows = (data ?? []) as Product[];
      setProducts((current) => [
        ...current,
        ...rows.slice(0, PAGE_SIZE),
      ]);
      setHasMore(rows.length > PAGE_SIZE);
    } catch (error) {
      console.error("LOAD MORE PRODUCTS ERROR:", error);
      setCatalogError("Couldn't load more products. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
            Products to explore
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {activeSearch
              ? `Search results for “${activeSearch}”`
              : "Discover what's available on ADADI"}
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
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-gray-300" />
          <h3 className="mt-4 text-base font-semibold text-gray-900">
            No products found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Try another product name.
          </p>
          {activeSearch && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                void loadCatalog("");
              }}
              className="mt-5 rounded-lg bg-[#8B1E3F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#64152E]"
            >
              Clear search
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
                  userId={userId}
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