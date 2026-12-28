"use client";

import { useState } from "react";
import { Check, ChevronDown, LoaderCircle, ShoppingBag, Store } from "lucide-react";
import { createClient } from "@/app/lib/supabase/client";
import { useCart } from "@/app/components/cart/CartProvider";

type Seller = {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  image_url: string | null;
  business_id: string;
  business_name: string;
  business_slug: string;
};

type Props = {
  productKey: string;
  productName: string;
};

export default function ProductCardAddToCart({ productKey, productName }: Props) {
  const { addToCart, isInCart } = useCart();
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [showSellers, setShowSellers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addingSeller, setAddingSeller] = useState<string | null>(null);
  const [addedSeller, setAddedSeller] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleAddClick() {
    if (loading) return;
    setLoading(true);
    setError("");
    setAddedSeller(null);

    try {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from("product_catalog_sellers")
        .select("id, name, slug, price, image_url, business_id, business_name, business_slug")
        .eq("product_key", productKey)
        .order("price", { ascending: true });

      if (queryError) throw queryError;

      const uniqueSellers = new Map<string, Seller>();
      for (const seller of (data ?? []) as Seller[]) {
        if (!uniqueSellers.has(seller.business_id)) {
          uniqueSellers.set(seller.business_id, seller);
        }
      }

      const availableSellers = Array.from(uniqueSellers.values());
      if (availableSellers.length === 0) {
        setError("No sellers are available for this product.");
        return;
      }

      setSellers(availableSellers);
      if (availableSellers.length === 1) {
        addSellerToCart(availableSellers[0]);
      } else {
        setShowSellers(true);
      }
    } catch (err) {
      console.error("ADD TO CART SELLER LOOKUP ERROR:", err);
      setError("Couldn't load sellers. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function addSellerToCart(seller: Seller) {
    setAddingSeller(seller.business_id);
    addToCart({
      id: seller.id,
      businessId: seller.business_id,
      businessName: seller.business_name,
      businessSlug: seller.business_slug,
      name: seller.name || productName,
      slug: seller.slug,
      price: Number(seller.price),
      imageUrl: seller.image_url,
      quantity: 1,
    });
    setAddedSeller(seller.business_id);
    setShowSellers(false);
    setAddingSeller(null);
  }

  const inCart = sellers.some((seller) => isInCart(seller.id));

  return (
    <div className="relative px-3 pb-3 sm:px-4 sm:pb-4">
      <button
        type="button"
        onClick={handleAddClick}
        disabled={loading}
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#8B1E3F] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#64152E] disabled:cursor-wait disabled:opacity-60 sm:text-sm"
      >
        {loading ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : addedSeller || inCart ? (
          <Check className="h-4 w-4" />
        ) : (
          <ShoppingBag className="h-4 w-4" />
        )}
        {loading ? "Loading sellers..." : addedSeller || inCart ? "In Cart" : "Add to Cart"}
        {!loading && !addedSeller && !inCart && <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {error && <p role="status" className="mt-2 text-xs text-red-600">{error}</p>}

      {showSellers && (
        <div className="absolute bottom-full left-3 right-3 z-30 mb-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl sm:left-4 sm:right-4">
          <div className="border-b border-gray-100 px-3 py-2.5">
            <p className="text-xs font-bold text-gray-900">Choose a seller</p>
            <p className="mt-0.5 text-[11px] text-gray-500">Select a business to add its listing to your cart.</p>
          </div>
          <div className="max-h-52 overflow-y-auto p-1.5">
            {sellers.map((seller) => (
              <button
                key={seller.business_id}
                type="button"
                disabled={addingSeller !== null}
                onClick={() => addSellerToCart(seller)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 text-left transition hover:bg-[#8B1E3F]/5 disabled:opacity-60"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Store className="h-4 w-4 shrink-0 text-[#8B1E3F]" />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-gray-900">{seller.business_name}</span>
                    <span className="block text-[11px] text-gray-500">Add this seller's listing</span>
                  </span>
                </span>
                <span className="shrink-0 text-xs font-bold text-[#8B1E3F]">₦{Number(seller.price).toLocaleString("en-NG")}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowSellers(false)}
            className="w-full border-t border-gray-100 px-3 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
