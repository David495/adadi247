import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";

import { createClient } from "@/app/lib/supabase/server";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProductCatalog from "./components/products/ProductCatalog";

type ProductRow = {
  id: string;
  business_id: string;
  name: string;
  slug: string;
  price: number | string;
  image_url: string | null;
  created_at: string;
  business: {
    id: string;
    name: string;
    slug: string;
    category: string | null;
  };
};

type CatalogProduct = {
  id: string;
  productKey: string;
  name: string;
  price: number;
  imageUrl: string | null;
  category: string;
  sellerCount: number;
};

const benefits = [
  {
    icon: ShieldCheck,
    title: "Trusted businesses",
    description: "Shop with confidence",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "Safe and secure checkout",
  },
  {
    icon: Truck,
    title: "Flexible delivery",
    description: "Delivery or pickup",
  },
  {
    icon: Users,
    title: "Support local",
    description: "Help local businesses grow",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rows: ProductRow[] = [];
  let offset = 0;
  const pageSize = 1000;
  let productError: string | null = null;

  while (offset < 10000) {
    const { data, error } = await supabase
      .from("products")
      .select(
        "id, business_id, name, slug, price, image_url, created_at, business:businesses!inner(id, name, slug, category)"
      )
      .eq("is_available", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      console.error("HOMEPAGE PRODUCT CATALOG ERROR:", error);
      productError = "We couldn't load products right now.";
      break;
    }

    const pageRows = (data ?? []) as unknown as ProductRow[];
    rows.push(...pageRows);

    if (pageRows.length < pageSize) break;
    offset += pageSize;
  }

  const groupedProducts = new Map<
    string,
    {
      id: string;
      productKey: string;
      name: string;
      price: number;
      imageUrl: string | null;
      category: string;
      sellerIds: Set<string>;
    }
  >();

  for (const product of rows) {
    const name = product.name?.trim();
    if (!name) continue;

    const productKey = name.toLocaleLowerCase();
    const groupKey = product.name;
    const price = Number(product.price);
    const existing = groupedProducts.get(groupKey);

    if (!existing) {
      groupedProducts.set(groupKey, {
        id: product.id,
        productKey,
        name,
        price: Number.isFinite(price) ? price : 0,
        imageUrl: product.image_url,
        category: product.business?.category || "Other",
        sellerIds: new Set([product.business_id]),
      });
      continue;
    }

    if (Number.isFinite(price) && price > 0) {
      existing.price = existing.price > 0
        ? Math.min(existing.price, price)
        : price;
    }

    existing.sellerIds.add(product.business_id);

    if (!existing.imageUrl && product.image_url) {
      existing.imageUrl = product.image_url;
    }
  }

  const products: CatalogProduct[] = Array.from(
    groupedProducts.values()
  ).map((product) => ({
    id: product.id,
    productKey: product.productKey,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl,
    category: product.category,
    sellerCount: product.sellerIds.size,
  }));

  const likedProductKeys: string[] = [];

  if (user) {
    const { data: likes, error: likesError } = await supabase
      .from("product_likes")
      .select("product_key")
      .eq("user_id", user.id);

    if (likesError) {
      console.error("HOMEPAGE PRODUCT LIKES ERROR:", likesError);
    } else {
      likedProductKeys.push(
        ...(likes ?? []).map((like) => like.product_key)
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF8F6] text-gray-900">
      <Navbar />

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 pb-7 pt-8 sm:px-6 sm:pb-9 sm:pt-10 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8B1E3F] sm:text-sm">
                The ADADI marketplace
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl">
                Find your next favourite.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
                Browse products from trusted local businesses and compare your options in one place.
              </p>
            </div>

            <Link
              href="/businesses"
              className="inline-flex w-fit shrink-0 items-center gap-2 text-sm font-semibold text-[#8B1E3F] transition hover:gap-3"
            >
              Explore businesses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <ProductCatalog
        products={products}
        likedProductKeys={likedProductKeys}
        isAuthenticated={Boolean(user)}
        loadError={productError}
      />

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className={`flex items-center gap-3 px-4 py-5 sm:px-6 sm:py-6 ${
                  index < 2 ? "border-b border-gray-200 lg:border-b-0" : ""
                } ${
                  index % 2 === 0 ? "border-r border-gray-200" : ""
                } ${index < 3 ? "lg:border-r" : ""}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B1E3F]/10">
                  <Icon className="h-5 w-5 text-[#8B1E3F]" />
                </div>
                <div>
                  <p className="text-xs font-bold sm:text-sm">{benefit.title}</p>
                  <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#8B1E3F]">
          <div className="flex flex-col items-start justify-between gap-6 px-6 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:px-14">
            <div className="max-w-2xl text-white">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">
                For local businesses
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Put your products in front of more customers.
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/75 sm:text-base">
                Create your ADADI storefront and let customers discover what you sell.
              </p>
            </div>
            <Link
              href="/business-login"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#8B1E3F] transition hover:bg-orange-50"
            >
              Start selling
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
