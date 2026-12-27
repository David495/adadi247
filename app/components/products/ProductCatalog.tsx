"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, ShoppingBag, Store } from "lucide-react";
import { getOptimizedImageUrl } from "@/app/lib/image";
import ProductLikeButton from "./ProductLikeButton";

type Product = {
  id: string;
  productKey: string;
  name: string;
  price: number;
  imageUrl: string | null;
  category: string;
  sellerCount: number;
};

type ProductCatalogProps = {
  products: Product[];
  likedProductKeys: string[];
  isAuthenticated: boolean;
  loadError: string | null;
};

export default function ProductCatalog({
  products,
  likedProductKeys,
  isAuthenticated,
  loadError,
}: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(24);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((product) => product.category).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    return ["All", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
            Products to explore
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {filteredProducts.length.toLocaleString("en-NG")}{" "}
            {filteredProducts.length === 1 ? "product" : "products"} available
          </p>
        </div>

        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setVisibleCount(24);
            }}
            placeholder="Search products..."
            className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/10"
          />
        </label>
      </div>

      {categories.length > 1 && (
        <div className="mb-7 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                setVisibleCount(24);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedCategory === category
                  ? "bg-[#8B1E3F] text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-[#8B1E3F]/30 hover:text-[#8B1E3F]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {loadError ? (
        <div className="rounded-2xl border border-red-200 bg-white px-6 py-14 text-center">
          <ShoppingBag className="mx-auto h-9 w-9 text-red-400" />
          <h3 className="mt-4 text-base font-semibold text-gray-900">
            Products are temporarily unavailable
          </h3>
          <p className="mt-2 text-sm text-gray-500">{loadError}</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-gray-300" />
          <h3 className="mt-4 text-base font-semibold text-gray-900">
            No products found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Try another search or choose a different category.
          </p>
          {(searchQuery || selectedCategory !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setVisibleCount(24);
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
            {visibleProducts.map((product) => (
              <article
                key={product.productKey}
                className="group relative min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#8B1E3F]/20 hover:shadow-lg"
              >
                <ProductLikeButton
                  productKey={product.productKey}
                  initialLiked={likedProductKeys.includes(product.productKey)}
                  isAuthenticated={isAuthenticated}
                />

                <Link
                  href={`/products/${product.id}`}
                  className="block"
                  aria-label={`View ${product.name}`}
                >
                  <div className="relative aspect-square overflow-hidden bg-[#F4F1EF]">
                    {product.imageUrl ? (
                      <img
                        src={getOptimizedImageUrl(product.imageUrl, {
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
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#8B1E3F] shadow-sm">
                      {product.category}
                    </span>
                  </div>

                  <div className="p-3 sm:p-4">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-gray-900 transition group-hover:text-[#8B1E3F] sm:text-[15px]">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-base font-extrabold text-[#8B1E3F] sm:text-lg">
                      From ₦{product.price.toLocaleString("en-NG")}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-gray-500 sm:text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Store className="h-3.5 w-3.5 shrink-0" />
                        {product.sellerCount}{" "}
                        {product.sellerCount === 1 ? "seller" : "sellers"}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#8B1E3F]" />
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {visibleCount < filteredProducts.length && (
            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 24)}
                className="rounded-xl border border-[#8B1E3F]/20 bg-white px-6 py-3 text-sm font-bold text-[#8B1E3F] transition hover:bg-[#8B1E3F] hover:text-white"
              >
                Load more products
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
