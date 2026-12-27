"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { ColorPicker } from "@/components/color-picker";
import { FavoriteButton } from "@/components/favorite-button";
import {
  colorStock,
  isSoldOut,
  resolveSelection,
  type StockStatus,
  stockStatus,
} from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { productHref } from "@/lib/urls";
import { CardGallery } from "./card-gallery";
import { QuickAdd } from "./quick-add";

export type CardProduct = Pick<
  Product,
  "slug" | "name" | "brand" | "fastDelivery" | "colors"
>;

type Props = {
  product: CardProduct;
  isFavorite: boolean;
  heading: "h2" | "h3";
  rating: ReactNode;
  price: ReactNode;
};

export function CardInteractive({
  product,
  isFavorite,
  heading: Heading,
  rating,
  price,
}: Props) {
  const [colorSlug, setColorSlug] = useState(
    () => resolveSelection(product, {}).color.slug,
  );
  const { color } = resolveSelection(product, { color: colorSlug });
  const status = stockStatus(colorStock(color));
  const href = productHref(product.slug, { color: color.slug });

  return (
    <article className="flex h-full flex-col rounded-md border border-line bg-white transition-shadow hover:shadow-[0_2px_12px_rgb(20_33_61/0.14)]">
      <div className="relative">
        <CardGallery
          // Renk değişince galeri ilk görselden başlar.
          key={color.slug}
          images={color.images}
          href={href}
          label={`${product.name}, ${color.name}`}
          dimmed={status.kind === "sold_out"}
        />
        <CardBadges
          status={status}
          productSoldOut={isSoldOut(product)}
          fastDelivery={product.fastDelivery}
        />
        <div className="absolute top-1.5 right-1.5">
          <FavoriteButton
            slug={product.slug}
            name={product.name}
            initialFavorite={isFavorite}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-1 pb-2.5">
        <ColorPicker
          colors={product.colors}
          value={color.slug}
          onChange={setColorSlug}
        />
        <Heading className="line-clamp-2 max-sm:min-h-10 text-[0.8125rem] leading-5">
          <Link href={href} className="hover:underline">
            <span className="font-bold">{product.brand}</span> {product.name}
          </Link>
        </Heading>
        <div className="mt-1.5">{rating}</div>
        <div className="mt-2 mb-3">{price}</div>
        <div className="mt-auto">
          <QuickAdd
            key={color.slug}
            slug={product.slug}
            name={product.name}
            color={color}
            productSoldOut={isSoldOut(product)}
          />
        </div>
      </div>
    </article>
  );
}

function CardBadges({
  status,
  productSoldOut,
  fastDelivery,
}: {
  status: StockStatus;
  productSoldOut: boolean;
  fastDelivery: boolean;
}) {
  const badge =
    "rounded-sm px-1.5 py-1 text-[0.6875rem] leading-none font-bold";
  return (
    <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
      {status.kind === "sold_out" && (
        <span className={`${badge} bg-ink text-white`}>
          {productSoldOut ? "Tükendi" : "Bu renk tükendi"}
        </span>
      )}
      {status.kind === "low_stock" && (
        <span className={`${badge} bg-warning text-white`}>
          Son {status.left} ürün
        </span>
      )}
      {fastDelivery && status.kind !== "sold_out" && (
        <span className={`${badge} bg-saving text-white`}>Hızlı teslimat</span>
      )}
    </div>
  );
}
