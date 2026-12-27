import Link from "next/link";
import { Suspense } from "react";
import { ClockIcon, TruckIcon } from "@/components/icons";
import { products } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD, summarizeCart } from "@/lib/cart";
import { findProduct } from "@/lib/catalog";
import { readCart, readFavorites } from "@/lib/session";
import { CartLink } from "./cart-link";
import { CategoryNav } from "./category-nav";
import { FavoritesLink } from "./favorites-link";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";

export async function SiteHeader() {
  const { itemCount } = summarizeCart(products, await readCart());
  const favorites = (await readFavorites()).filter((slug) =>
    findProduct(products, slug),
  );

  return (
    <header className="relative z-20 bg-white shadow-card">
      <div className="bg-accent text-xs font-medium text-white">
        <p className="mx-auto flex h-8 max-w-7xl items-center justify-between px-3 sm:px-6">
          <span className="flex items-center gap-2">
            <TruckIcon className="size-4" />
            {FREE_SHIPPING_THRESHOLD / 100} TL ve üzeri siparişte kargo ücretsiz
          </span>
          <span className="flex items-center gap-2 max-md:hidden">
            <ClockIcon className="size-4" />
            Pazar hariç 16:00&apos;ya kadar verilen sipariş aynı gün kargoda
          </span>
        </p>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-x-2 px-3 py-2.5 sm:gap-x-10 sm:px-6 sm:py-3">
        <Link href="/" aria-label="Demo Mağaza ana sayfa" className="shrink-0">
          <Logo className="h-7 w-auto sm:h-11" />
        </Link>
        <div className="min-w-0 flex-1 sm:max-w-2xl">
          <Suspense>
            <SearchBox />
          </Suspense>
        </div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <FavoritesLink initialSlugs={favorites} />
          <CartLink initialCount={itemCount} />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 max-sm:hidden">
        <Suspense>
          <CategoryNav />
        </Suspense>
      </div>
    </header>
  );
}
