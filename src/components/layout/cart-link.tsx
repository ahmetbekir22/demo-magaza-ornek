"use client";

import Link from "next/link";
import { BasketIcon } from "@/components/icons";
import { useCartCount } from "@/components/shop-store";

export function CartLink({ initialCount }: { initialCount: number }) {
  const count = useCartCount(initialCount);

  return (
    <Link
      href="/sepet"
      className="relative flex h-11 items-center gap-2 rounded-full bg-accent px-3 sm:px-4 text-sm font-semibold text-white shadow-card hover:bg-accent-dark"
    >
      <BasketIcon />
      <span className="max-sm:sr-only">
        Sepetim<span className="sr-only"> {count} ürün</span>
      </span>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="min-w-6 rounded-full bg-white px-1.5 text-center text-sm leading-6 font-semibold text-accent tabular-nums max-sm:absolute max-sm:-top-1 max-sm:-right-1 max-sm:min-w-5 max-sm:px-1 max-sm:text-xs max-sm:leading-5 max-sm:shadow-card"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
