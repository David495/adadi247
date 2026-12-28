import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, ShoppingBag, Store } from "lucide-react";

import { createClient } from "@/app/lib/supabase/server";
import { getOptimizedImageUrl } from "@/app/lib/image";
import Navbar from "@/app/components/layout/Navbar";
import Footer from "@/app/components/layout/Footer";
import ProductLikeButton from "@/app/components/products/ProductLikeButton";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

type BusinessListing = {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  image_url: string | null;
  business_id: string;
  business_name: string;
  business_slug: string;
  business_category: string | null;
  business_logo_url: string | null;
  business_address: string | null;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("product_catalog")
    .select("id, product_key, name, description, price, image_url, seller_count")
    .eq("id", id)
    .maybeSingle();

  if (productError) {
    console.error("PRODUCT PAGE ERROR:", productError);
  }

  if (!product) notFound();

  const { data: listings, error: listingsError } = await supabase
    .from("product_catalog_sellers")
    .select(
      "id, name, slug, price, image_url, business_id, business_name, business_slug, business_category, business_logo_url, business_address"
    )
    .eq("product_key", product.product_key)
    .order("price", { ascending: true });

  if (listingsError) {
    console.error("PRODUCT SELLERS ERROR:", listingsError);
  }

  const sellersByBusiness = new Map<string, BusinessListing>();

  for (const listing of (listings ?? []) as BusinessListing[]) {
    if (!sellersByBusiness.has(listing.business_id)) {
      sellersByBusiness.set(listing.business_id, listing);
    }
  }

  const sellers = Array.from(sellersByBusiness.values());
  const prices = sellers.map((seller) => Number(seller.price)).filter(Number.isFinite);
  const lowestPrice = prices.length ? Math.min(...prices) : Number(product.price);
  const highestPrice = prices.length ? Math.max(...prices) : lowestPrice;

  const {
    data: { claims },
  } = await supabase.auth.getClaims();

  const userId = claims?.sub ?? null;

  let initialLiked = false;

  if (userId) {
    const { data: like } = await supabase
      .from("product_likes")
      .select("product_key")
      .eq("user_id", userId)
      .eq("product_key", product.product_key)
      .maybeSingle();

    initialLiked = Boolean(like);
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FAF8F6]">
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#8B1E3F] transition hover:gap-3"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>

          <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
            <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white">
              <div className="aspect-square bg-[#F1EEEC]">
                {product.image_url ? (
                  <img
                    src={getOptimizedImageUrl(product.image_url, {
                      width: 900,
                      height: 900,
                      quality: 70,
                    })}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-400">
                    <ShoppingBag className="h-16 w-16" />
                    <span className="text-sm">No image available</span>
                  </div>
                )}
              </div>
              <ProductLikeButton
                productKey={product.product_key}
                initialLiked={initialLiked}
                isAuthenticated={Boolean(userId)}
                userId={userId}
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8B1E3F]">
                Product details
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-4 text-2xl font-extrabold text-[#8B1E3F]">
                {lowestPrice === highestPrice
                  ? `₦${lowestPrice.toLocaleString("en-NG")}`
                  : `₦${lowestPrice.toLocaleString("en-NG")} – ₦${highestPrice.toLocaleString("en-NG")}`}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Available from {sellers.length || product.seller_count}{" "}
                {(sellers.length || product.seller_count) === 1
                  ? "business"
                  : "businesses"}
              </p>

              {product.description && (
                <div className="mt-6 border-t border-gray-200 pt-6">
                  <h2 className="text-sm font-bold text-gray-900">
                    About this product
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-gray-600">
                    {product.description}
                  </p>
                </div>
              )}

              <div className="mt-8 border-t border-gray-200 pt-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-950">
                      Businesses selling this product
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Compare sellers and choose where you want to shop.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#8B1E3F]/10 px-3 py-1.5 text-xs font-bold text-[#8B1E3F]">
                    {sellers.length || product.seller_count} sellers
                  </span>
                </div>

                {listingsError ? (
                  <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    We couldn't load the seller list. Please refresh and try again.
                  </div>
                ) : sellers.length > 0 ? (
                  <div className="mt-5 space-y-3">
                    {sellers.map((seller) => (
                      <Link
                        key={seller.business_id}
                        href={`/businesses/${seller.business_slug}/products/${seller.slug}`}
                        className="group flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-[#8B1E3F]/30 hover:shadow-md sm:gap-4"
                      >
                        {seller.business_logo_url ? (
                          <img
                            src={getOptimizedImageUrl(seller.business_logo_url, {
                              width: 120,
                              height: 120,
                              quality: 60,
                            })}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-12 shrink-0 rounded-xl border border-gray-100 object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#8B1E3F]/10 text-[#8B1E3F]">
                            <Store className="h-5 w-5" />
                          </span>
                        )}

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-gray-900 group-hover:text-[#8B1E3F]">
                            {seller.business_name}
                          </span>
                          <span className="mt-1 block truncate text-xs text-gray-500">
                            {seller.business_category || "Local business"}
                            {seller.business_address
                              ? ` · ${seller.business_address}`
                              : ""}
                          </span>
                        </span>

                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-extrabold text-[#8B1E3F]">
                            ₦{Number(seller.price).toLocaleString("en-NG")}
                          </span>
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 group-hover:text-[#8B1E3F]">
                            View offer
                            <ArrowLeft className="h-3 w-3 rotate-180" />
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
                    <MapPin className="mx-auto h-8 w-8 text-gray-300" />
                    <p className="mt-3 text-sm font-semibold text-gray-800">
                      No sellers are available right now
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Please check back later.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}