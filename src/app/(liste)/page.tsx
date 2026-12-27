import Link from "next/link";
import {
  CategoryFilter,
  type CategoryOption,
} from "@/components/listing/category-filter";
import { HeroBanner } from "@/components/listing/hero-banner";
import { LinkSelect } from "@/components/listing/link-select";
import { ProductGrid } from "@/components/listing/product-grid";
import { MessagePage, primaryButton } from "@/components/message-page";
import { ProductCard } from "@/components/product-card/product-card";
import { products } from "@/data/products";
import {
  CATEGORY_LABELS,
  countByCategory,
  SORT_LABELS,
  SORT_OPTIONS,
} from "@/lib/catalog";
import { parseListQuery } from "@/lib/schemas";
import { readFavorites } from "@/lib/session";
import { listProducts } from "@/lib/shop";
import { CATEGORY_SLUGS } from "@/lib/types";
import { listHref } from "@/lib/urls";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ListPage({ searchParams }: Props) {
  const query = parseListQuery(await searchParams);
  const favorites = await readFavorites();
  const items = listProducts({
    search: query.ara,
    category: query.kategori,
    sort: query.sirala,
  });
  const title = query.kategori
    ? CATEGORY_LABELS[query.kategori]
    : "Tüm ürünler";

  const counts = countByCategory(products, query.ara);
  const categories: CategoryOption[] = [
    {
      slug: undefined,
      label: "Tüm ürünler",
      count: counts.total,
      href: listHref({ ...query, kategori: undefined }),
    },
    ...CATEGORY_SLUGS.map((slug) => ({
      slug,
      label: CATEGORY_LABELS[slug],
      count: counts[slug],
      href: listHref({ ...query, kategori: slug }),
    })),
  ];

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
      {!query.ara && !query.kategori && !query.sirala && (
        <HeroBanner slug="keten-gomlek" />
      )}
      <div className="grid gap-6 lg:grid-cols-[12rem_1fr] lg:gap-8">
        <CategoryFilter options={categories} current={query.kategori} />

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <h1 className="text-lg font-bold sm:text-xl">{title}</h1>
              <p
                role="status"
                className="min-w-0 text-sm break-words text-muted"
              >
                {query.ara ? `“${query.ara}” için ` : ""}
                {items.length} ürün
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 max-sm:w-full sm:flex sm:gap-4">
              <div className="lg:hidden">
                <LinkSelect
                  label="Kategori"
                  value={query.kategori ?? ""}
                  options={categories.map(({ slug, label, count, href }) => ({
                    value: slug ?? "",
                    label: `${label} (${count})`,
                    href,
                  }))}
                />
              </div>
              <LinkSelect
                label="Sırala"
                value={query.sirala ?? "onerilen"}
                options={SORT_OPTIONS.map((value) => ({
                  value,
                  label: SORT_LABELS[value],
                  href: listHref({ ...query, sirala: value }),
                }))}
              />
            </div>
          </div>

          {items.length === 0 ? (
            <MessagePage
              heading="h2"
              title="Aradığın ürün bulunamadı"
              description="Daha kısa bir kelime dene ya da bütün ürünlere göz at."
            >
              <Link href="/" className={primaryButton}>
                Tüm ürünleri göster
              </Link>
            </MessagePage>
          ) : (
            <ProductGrid>
              {items.map((item) => (
                <li key={item.slug} className="min-w-0">
                  <ProductCard
                    item={item}
                    isFavorite={favorites.includes(item.slug)}
                  />
                </li>
              ))}
            </ProductGrid>
          )}
        </div>
      </div>
    </main>
  );
}
