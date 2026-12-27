import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/listing/product-grid";
import { PriceBlock } from "@/components/price-block";
import { ProductCard } from "@/components/product-card/product-card";
import { DeliveryEstimator } from "@/components/product-detail/delivery-estimator";
import { ProductDetail } from "@/components/product-detail/product-detail";
import { ReviewSection } from "@/components/product-detail/review-section";
import { RatingLine } from "@/components/rating-line";
import { products } from "@/data/products";
import { reviews } from "@/data/reviews";
import { CATEGORY_LABELS, findProduct, similarProducts } from "@/lib/catalog";
import { type CitySlug, estimateDelivery } from "@/lib/delivery";
import { formatPrice } from "@/lib/pricing";
import { queryReviews, reviewsOf, summarizeReviews } from "@/lib/reviews";
import { parseReviewFilter } from "@/lib/schemas";
import { readFavorites } from "@/lib/session";
import { toListItem } from "@/lib/shop";
import { listHref } from "@/lib/urls";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const DEFAULT_CITY: CitySlug = "istanbul";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = findProduct(products, (await params).slug);
  if (!product) return {};
  return {
    title: `${product.brand} ${product.name}`,
    description: product.description,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = findProduct(products, (await params).slug);
  if (!product) notFound();

  const filter = parseReviewFilter(await searchParams);
  const favorites = await readFavorites();
  const item = toListItem(product);
  const productReviews = reviewsOf(reviews, product.slug);

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6">
      <nav aria-label="Sayfa yolu" className="mb-3 text-xs text-muted">
        <ol className="flex gap-2">
          <li>
            <Link href="/" className="hover:underline">
              Tüm ürünler
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={listHref({ kategori: product.category })}
              className="hover:underline"
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
          </li>
        </ol>
      </nav>

      <ProductDetail
        key={product.slug}
        product={{
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          fastDelivery: product.fastDelivery,
          colors: product.colors,
        }}
        isFavorite={favorites.includes(product.slug)}
        priceLabel={formatPrice(product.price)}
        heading={
          <div>
            <h1 className="text-lg leading-7 font-semibold md:text-2xl md:leading-8">
              <span className="block text-sm leading-5 text-accent">
                {product.brand}{" "}
              </span>
              {product.name}
            </h1>
            <a href="#yorumlar" className="mt-1 inline-block hover:underline">
              <RatingLine rating={item.rating} />
            </a>
          </div>
        }
        price={<PriceBlock item={item} size="large" />}
        delivery={
          <DeliveryEstimator
            slug={product.slug}
            fastDelivery={product.fastDelivery}
            initialCity={DEFAULT_CITY}
            initialEstimate={estimateDelivery({
              now: new Date(),
              city: DEFAULT_CITY,
              fastDelivery: product.fastDelivery,
            })}
          />
        }
      />

      <nav
        aria-label="Sayfa bölümleri"
        className="mt-10 border-b border-line text-sm font-bold"
      >
        <ul className="flex gap-6 sm:gap-10">
          {[
            { href: "#bilgi", label: "Ürün bilgisi" },
            { href: "#yorumlar", label: `Yorumlar (${productReviews.length})` },
            { href: "#benzer", label: "Benzer ürünler" },
          ].map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="block border-b-3 border-transparent py-3 hover:border-accent"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section
        id="bilgi"
        aria-labelledby="bilgi-baslik"
        className="mt-6 scroll-mt-4 text-sm"
      >
        <h2 id="bilgi-baslik" className="text-lg font-bold">
          Ürün bilgisi
        </h2>
        <div className="mt-3 grid gap-6 md:grid-cols-2 md:gap-12">
          <p className="leading-6">{product.description}</p>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line">
            {product.features.map((feature) => (
              <li key={feature} className="bg-white px-3 py-2.5 even:bg-mist">
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ReviewSection
        key={`${product.slug}-yorumlar`}
        slug={product.slug}
        summary={summarizeReviews(productReviews)}
        initialFilter={filter}
        initialPage={queryReviews(productReviews, filter)}
      />

      <section
        id="benzer"
        aria-labelledby="benzer-baslik"
        className="mt-10 scroll-mt-4"
      >
        <h2 id="benzer-baslik" className="mb-3 text-lg font-bold">
          Benzer ürünler
        </h2>
        <ProductGrid>
          {similarProducts(products, product).map((similar) => (
            <li key={similar.slug} className="min-w-0">
              <ProductCard
                item={toListItem(similar)}
                isFavorite={favorites.includes(similar.slug)}
                heading="h3"
              />
            </li>
          ))}
        </ProductGrid>
      </section>
    </main>
  );
}
