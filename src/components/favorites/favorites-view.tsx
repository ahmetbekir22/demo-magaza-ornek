"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { ProductGrid } from "@/components/listing/product-grid";
import { MessagePage, primaryButton } from "@/components/message-page";
import { useFavoriteSlugs } from "@/components/shop-store";

type FavoriteItem = { slug: string; card: ReactNode };

/**
 * Kartlar sunucuda çizilip hazır gelir. Burada yalnızca hangilerinin hâlâ
 * favori olduğuna bakılır; kalbi kapatılan ürün hemen listeden çıkar.
 */
export function FavoritesView({ items }: { items: FavoriteItem[] }) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const slugs = useFavoriteSlugs(items.map((item) => item.slug));
  const visible = slugs
    .flatMap((slug) => items.filter((item) => item.slug === slug))
    .reverse();
  const count = visible.length;
  const previousCount = useRef(count);

  // Geri tuşuyla eski sayfaya dönülünce yeni favorinin kartı eksik olabilir.
  const missing = slugs.length > count;
  useEffect(() => {
    if (missing) router.refresh();
  }, [missing, router]);

  // Çıkarılan kartla birlikte odak kaybolmasın.
  useEffect(() => {
    if (count < previousCount.current) {
      heading.current?.focus({ preventScroll: true });
    }
    previousCount.current = count;
  }, [count]);

  return (
    <>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-2xl font-semibold tracking-tight outline-none"
      >
        Favorilerim
        {count > 0 && (
          <span
            role="status"
            className="ml-3 text-sm font-normal tracking-normal text-muted"
          >
            {count} ürün
          </span>
        )}
      </h1>

      {count === 0 ? (
        <MessagePage
          heading="h2"
          title="Henüz favorin yok"
          description="Beğendiğin ürünün kalbine bas, burada toplansın."
        >
          <Link href="/" className={primaryButton}>
            Ürünlere göz at
          </Link>
        </MessagePage>
      ) : (
        <div className="mt-4">
          <ProductGrid>
            {visible.map(({ slug, card }) => (
              <li key={slug} className="min-w-0">
                {card}
              </li>
            ))}
          </ProductGrid>
        </div>
      )}
    </>
  );
}
