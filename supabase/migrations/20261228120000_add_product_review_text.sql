alter table public.product_reviews
  add column if not exists review_text text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'product_reviews_review_text_length_check'
      and conrelid = 'public.product_reviews'::regclass
  ) then
    alter table public.product_reviews
      add constraint product_reviews_review_text_length_check
      check (review_text is null or char_length(review_text) <= 2000);
  end if;
end
$$;
