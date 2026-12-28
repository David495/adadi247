"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { createClient } from "@/app/lib/supabase/client";

type CustomerReview = {
  user_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  author: string;
};

type ProductRatingProps = {
  productId: string;
  businessId: string;
  initialAverage: number;
  initialCount: number;
  initialUserRating: number | null;
  initialUserReview: string;
  initialReviews: CustomerReview[];
};

export default function ProductRating({
  productId,
  businessId,
  initialAverage,
  initialCount,
  initialUserRating,
  initialUserReview,
  initialReviews,
}: ProductRatingProps) {
  const [average, setAverage] = useState(initialAverage);
  const [count, setCount] = useState(initialCount);
  const [userRating, setUserRating] = useState<number | null>(initialUserRating);
  const [selected, setSelected] = useState(initialUserRating ?? 0);
  const [reviewText, setReviewText] = useState(initialUserReview);
  const [reviews, setReviews] = useState(initialReviews);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submitReview() {
    if (selected < 1 || selected > 5 || pending) return;

    setPending(true);
    setMessage("");

    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please log in to leave a rating or review.");
      setPending(false);
      return;
    }

    const cleanReview = reviewText.trim();

    const { error } = await supabase
      .from("product_reviews")
      .upsert(
        {
          product_id: productId,
          business_id: businessId,
          user_id: user.id,
          rating: selected,
          review_text: cleanReview || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "product_id,user_id" }
      );

    if (error) {
      console.error("Product review save failed:", error);
      setMessage("Your review couldn't be saved. Please try again.");
      setPending(false);
      return;
    }

    const { data: savedReviews, error: fetchError } = await supabase
      .from("product_reviews")
      .select("rating, review_text, created_at, user_id")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setMessage("Your review was saved, but the updated list couldn't be loaded.");
      setUserRating(selected);
      setPending(false);
      return;
    }

    const savedRatings = (savedReviews ?? []).map((review) => Number(review.rating));
    setAverage(savedRatings.length ? savedRatings.reduce((sum, rating) => sum + rating, 0) / savedRatings.length : 0);
    setCount(savedRatings.length);
    setUserRating(selected);

    const userIds = [...new Set((savedReviews ?? []).map((review) => review.user_id))];
    const { data: profiles } = userIds.length
      ? await supabase.from("profiles").select("id, full_name").in("id", userIds)
      : { data: [] };

    const profileNames = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name || "Customer"]));

    setReviews((savedReviews ?? []).map((review) => ({
      user_id: review.user_id,
      rating: Number(review.rating),
      review_text: review.review_text,
      created_at: review.created_at,
      author: profileNames.get(review.user_id) || (review.user_id === user.id ? user.user_metadata?.full_name || "You" : "Customer"),
    })));

    setMessage("Thanks! Your rating and review have been saved.");
    setPending(false);
  }

  return (
    <section className="rounded-2xl border border-[#6b1224]/10 bg-white p-5 shadow-sm" aria-label="Product ratings and reviews">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-gray-900">Customer ratings & reviews</h2>
          <p className="mt-1 text-sm text-gray-500">
            {count ? <><span className="font-semibold text-gray-900">{average.toFixed(1)}</span> out of 5 · {count} {count === 1 ? "review" : "reviews"}</> : "Be the first to review this product"}
          </p>
        </div>
        <div className="flex items-center gap-1" aria-label={`Average rating ${average.toFixed(1)} out of 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} size={20} className={star <= Math.round(average) ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-4">
        <p className="text-sm font-medium text-gray-700">{userRating ? "Update your rating and review" : "Rate this product"}</p>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button" disabled={pending} onClick={() => setSelected(star)} aria-label={`Rate ${star} out of 5 stars`} className="rounded p-1 transition hover:scale-110 disabled:opacity-50">
              <Star size={27} className={star <= selected ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
            </button>
          ))}
          <span className="ml-2 text-sm text-gray-500">{selected ? `${selected}/5` : "Select a rating"}</span>
        </div>

        <label htmlFor="product-review" className="mt-4 block text-sm font-medium text-gray-700">Write a review (optional)</label>
        <textarea
          id="product-review"
          value={reviewText}
          onChange={(event) => setReviewText(event.target.value.slice(0, 2000))}
          rows={4}
          maxLength={2000}
          placeholder="Share your experience with this product..."
          className="mt-2 w-full resize-y rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#6b1224] focus:ring-2 focus:ring-[#6b1224]/10"
        />
        <div className="mt-1 text-right text-xs text-gray-400">{reviewText.length}/2000</div>

        <button type="button" onClick={submitReview} disabled={pending || selected < 1} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#6b1224] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#53101c] disabled:cursor-not-allowed disabled:opacity-60">
          {pending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
          {pending ? "Saving..." : userRating ? "Update review" : "Submit review"}
        </button>
        {message && <p role="status" className="mt-3 text-sm text-gray-600">{message}</p>}
      </div>

      <div className="mt-6 border-t border-gray-100 pt-5">
        <h3 className="font-semibold text-gray-900">What customers are saying</h3>
        {reviews.length ? (
          <div className="mt-4 space-y-4">
            {reviews.map((review) => (
              <article key={review.user_id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-800">{review.author}</p>
                  <time className="text-xs text-gray-400" dateTime={review.created_at}>
                    {new Date(review.created_at).toLocaleDateString()}
                  </time>
                </div>
                <div className="mt-1 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} className={star <= review.rating ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
                  ))}
                </div>
                {review.review_text && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">{review.review_text}</p>}
                {!review.review_text && <p className="mt-2 text-sm italic text-gray-400">No written comment.</p>}
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-500">No customer reviews yet. Your feedback can help other shoppers.</p>
        )}
      </div>
    </section>
  );
}
