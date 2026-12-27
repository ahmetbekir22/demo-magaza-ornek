import Link from "next/link";
import { Suspense } from "react";
import { products } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD, summarizeCart } from "@/lib/cart";
import { readCart } from "@/lib/session";
import { CartLink } from "./cart-link";
import { CategoryNav } from "./category-nav";
import { SearchBox } from "./search-box";

export async function SiteHeader() {
  const { itemCount } = summarizeCart(products, await readCart());

  return (
    <header className="border-b border-line">
      <div className="bg-ink text-xs text-white">
        <p className="mx-auto flex h-8 max-w-7xl items-center justify-between px-3 sm:px-6">
          <span>
            {FREE_SHIPPING_THRESHOLD / 100} TL ve üzeri siparişte kargo ücretsiz
          </span>
          <span className="max-md:hidden">
            Pazar hariç 16:00&apos;ya kadar verilen sipariş aynı gün kargoda
          </span>
        </p>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:flex-nowrap sm:gap-x-10 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="text-2xl leading-none font-extrabold tracking-tighter sm:text-3xl"
        >
          <span className="border-b-4 border-cobalt">demo mağaza</span>
        </Link>
        <div className="max-sm:order-last max-sm:w-full sm:max-w-2xl sm:flex-1">
          <Suspense>
            <SearchBox />
          </Suspense>
        </div>
        <div className="ml-auto">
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
