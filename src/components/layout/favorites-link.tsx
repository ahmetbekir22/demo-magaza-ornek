"use client";

import Link from "next/link";
import { HeartIcon } from "@/components/icons";
import { useFavoriteSlugs } from "@/components/shop-store";

export function FavoritesLink({ initialSlugs }: { initialSlugs: string[] }) {
  const count = useFavoriteSlugs(initialSlugs).length;

  return (
    <Link
      href="/favoriler"
      className="relative flex h-11 min-w-11 items-center justify-center gap-2 rounded-full text-sm font-semibold hover:bg-mist lg:px-4"
    >
      <HeartIcon filled={false} />
      <span className="max-lg:sr-only">
        Favorilerim<span className="sr-only"> {count} ürün</span>
      </span>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="min-w-5 rounded-full bg-ink px-1 text-center text-xs leading-5 font-semibold text-white tabular-nums max-lg:absolute max-lg:-top-0.5 max-lg:-right-0.5"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
