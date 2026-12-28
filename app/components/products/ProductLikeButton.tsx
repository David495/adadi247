"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { createClient } from "@/app/lib/supabase/client";

type ProductLikeButtonProps = {
  productKey: string;
  initialLiked: boolean;
  isAuthenticated: boolean;
};

export default function ProductLikeButton({
  productKey,
  initialLiked,
  isAuthenticated,
}: ProductLikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function toggleLike() {
    if (loading) return;

    if (!isAuthenticated) {
      window.location.assign("/login");
      return;
    }

    setLoading(true);
    setFailed(false);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        window.location.assign("/login");
        return;
      }

      const result = liked
        ? await supabase
            .from("product_likes")
            .delete()
            .eq("user_id", user.id)
            .eq("product_key", productKey)
        : await supabase
            .from("product_likes")
            .insert({
              user_id: user.id,
              product_key: productKey,
            });

      if (result.error) {
        console.error("PRODUCT LIKE ERROR:", result.error);
        setFailed(true);
        return;
      }

      setLiked(!liked);
    } catch (error) {
      console.error("PRODUCT LIKE EXCEPTION:", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleLike}
      disabled={loading}
      aria-label={liked ? "Remove from liked products" : "Like product"}
      aria-pressed={liked}
      title={
        failed
          ? "Couldn't save your like. Try again."
          : isAuthenticated
            ? liked
              ? "Remove from liked products"
              : "Like product"
            : "Sign in to like this product"
      }
      className={`absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-md transition hover:scale-105 disabled:cursor-wait disabled:opacity-60 sm:right-3 sm:top-3 sm:h-10 sm:w-10 ${
        liked ? "text-rose-600" : "text-gray-500 hover:text-rose-600"
      }`}
    >
      <Heart
        className={`h-[18px] w-[18px] ${liked ? "fill-current" : ""}`}
      />
    </button>
  );
}
