import Image from "next/image";
import type { ReactNode } from "react";
import type { ProductImage } from "@/lib/types";

export function StickyBar({
  image,
  name,
  selection,
  priceLabel,
  error,
  children,
}: {
  image: ProductImage | undefined;
  name: string;
  selection: string;
  priceLabel: string;
  error: string | null;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      data-sticky-bar
      aria-label="Hızlı sepete ekle"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(20_33_61/0.08)]"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2 sm:px-6">
        {image && (
          <Image
            src={image.src}
            alt=""
            width={42}
            height={56}
            className="h-14 w-10.5 shrink-0 object-cover"
          />
        )}
        <div className="min-w-0 flex-1 text-sm leading-5">
          <p className="truncate font-semibold max-sm:hidden">{name}</p>
          {error ? (
            <p className="line-clamp-2 font-medium text-warning">{error}</p>
          ) : (
            <p className="truncate text-muted">{selection}</p>
          )}
          <p className="font-bold tabular-nums">{priceLabel}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
