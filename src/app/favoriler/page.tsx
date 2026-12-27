import type { Metadata } from "next";
import { FavoritesView } from "@/components/favorites/favorites-view";
import { ProductCard } from "@/components/product-card/product-card";
import { products } from "@/data/products";
import { findProduct } from "@/lib/catalog";
import { readFavorites } from "@/lib/session";
import { toListItem } from "@/lib/shop";

export const metadata: Metadata = { title: "Favorilerim" };

export default async function FavoritesPage() {
  const items = (await readFavorites()).flatMap((slug) => {
    const product = findProduct(products, slug);
    if (!product) return [];
    return {
      slug,
      card: <ProductCard item={toListItem(product)} isFavorite />,
    };
  });

  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <FavoritesView items={items} />
    </main>
  );
}
