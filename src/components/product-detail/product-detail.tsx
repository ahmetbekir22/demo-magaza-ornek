"use client";

import { useSearchParams } from "next/navigation";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { ColorPicker } from "@/components/color-picker";
import { FavoriteButton } from "@/components/favorite-button";
import { useAddToCart } from "@/components/use-add-to-cart";
import {
  buildSku,
  colorStock,
  hasSizes,
  isSoldOut,
  resolveSelection,
  stockStatus,
} from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { changeParams } from "@/lib/urls";
import { DetailGallery } from "./detail-gallery";
import { SizePicker } from "./size-picker";
import { StickyBar } from "./sticky-bar";

type Props = {
  product: Pick<Product, "slug" | "name" | "brand" | "fastDelivery" | "colors">;
  isFavorite: boolean;
  priceLabel: string;
  heading: ReactNode;
  price: ReactNode;
  delivery: ReactNode;
};

/**
 * Seçilen renk ve beden state'te değil, adrestedir. Bileşen adresi okur,
 * seçim yapılınca yalnızca adresi değiştirir.
 */
export function ProductDetail({
  product,
  isFavorite,
  priceLabel,
  heading,
  price,
  delivery,
}: Props) {
  const params = useSearchParams();
  const { color, size } = resolveSelection(product, {
    color: params.get("renk") ?? undefined,
    size: params.get("beden") ?? undefined,
  });
  const { pending, feedback, add, showError, clearFeedback } = useAddToCart();
  const sizeGroup = useRef<HTMLFieldSetElement>(null);
  const mainButton = useRef<HTMLButtonElement>(null);
  const mainButtonVisible = useIsVisible(mainButton);

  const sized = hasSizes(color);
  const soldOut = colorStock(color) === 0;
  const status = stockStatus(size ? size.stock : colorStock(color));

  function select(next: { color?: string; size?: string }) {
    // Yeni renkte aynı beden varsa seçili kalır, yoksa düşer.
    const selection = resolveSelection(product, {
      color: next.color ?? color.slug,
      size: next.size ?? size?.size,
    });
    const search = changeParams(window.location.search, {
      renk: selection.color.slug,
      beden: hasSizes(selection.color) ? selection.size?.size : undefined,
    });
    clearFeedback();
    window.history.replaceState(null, "", `?${search}`);
  }

  function handleAdd() {
    if (!size) {
      showError("Önce beden seç.");
      sizeGroup.current?.scrollIntoView({ block: "center" });
      sizeGroup.current
        ?.querySelector<HTMLInputElement>("input:not(:disabled)")
        ?.focus({ preventScroll: true });
      return;
    }
    void add(
      buildSku({ slug: product.slug, color: color.slug, size: size.size }),
    );
  }

  const soldOutLabel = isSoldOut(product) ? "Tükendi" : "Bu renk tükendi";
  const buttonLabel = soldOut
    ? soldOutLabel
    : pending
      ? "Ekleniyor"
      : feedback?.kind === "added"
        ? "Sepete eklendi"
        : "Sepete ekle";
  const buttonProps = {
    type: "button",
    disabled: soldOut,
    "aria-disabled": pending,
    onClick: handleAdd,
    children: buttonLabel,
  } as const;
  const buttonColor = soldOut
    ? "bg-mist text-muted"
    : feedback?.kind === "added"
      ? "bg-saving text-white"
      : "bg-accent text-white hover:bg-accent-dark";

  return (
    <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 md:grid-cols-2 md:grid-rows-[auto_auto_1fr] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_17rem] lg:grid-rows-[auto_1fr] lg:gap-x-8">
      {/* Dar ekranda ad görselin üstündedir ki ilk ekranda görünsün. */}
      <div className="min-w-0 md:col-start-2">{heading}</div>

      <div className="min-w-0 md:col-start-1 md:row-span-3 md:row-start-1 lg:row-span-2 lg:row-start-1">
        <DetailGallery
          key={color.slug}
          images={color.images}
          label={`${product.name}, ${color.name}`}
        />
      </div>

      <div className="min-w-0 space-y-4 text-sm md:col-start-2">
        <div className="rounded-2xl border border-line/70 p-4 shadow-card">
          {price}
        </div>

        <div>
          <p>
            <span className="text-muted">Renk:</span>{" "}
            <span className="font-semibold">{color.name}</span>
          </p>
          <div className="mt-2">
            <ColorPicker
              variant="image"
              colors={product.colors}
              value={color.slug}
              onChange={(slug) => select({ color: slug })}
            />
          </div>
        </div>

        {sized && (
          <SizePicker
            ref={sizeGroup}
            sizes={color.sizes}
            value={size?.size ?? null}
            onChange={(value) => select({ size: value })}
          />
        )}

        <div>
          {status.kind === "low_stock" && (
            <p className="mb-2 text-sm font-semibold text-warning">
              {size && sized
                ? `Bu bedende son ${status.left} ürün`
                : `Bu renkte son ${status.left} ürün`}
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              {...buttonProps}
              ref={mainButton}
              className={`h-13 min-w-0 flex-1 rounded-full font-bold ${buttonColor}`}
            />
            <FavoriteButton
              slug={product.slug}
              name={product.name}
              initialFavorite={isFavorite}
            />
          </div>
          {feedback?.kind === "error" && (
            <p className="mt-2 text-sm font-medium text-warning">
              {feedback.message}
            </p>
          )}
          <p role="status" className="sr-only">
            {feedback?.kind === "added" && `${product.name} sepete eklendi`}
            {feedback?.kind === "error" && feedback.message}
          </p>
        </div>
      </div>

      {!soldOut && (
        <div className="min-w-0 md:col-start-2 lg:col-start-3 lg:row-span-2 lg:row-start-1">
          {delivery}
        </div>
      )}

      {!mainButtonVisible && (
        <StickyBar
          image={color.images[0]}
          name={product.name}
          selection={[
            color.name,
            sized ? (size?.size ?? "Beden seçilmedi") : null,
          ]
            .filter(Boolean)
            .join(", ")}
          priceLabel={priceLabel}
          error={feedback?.kind === "error" ? feedback.message : null}
        >
          <button
            {...buttonProps}
            className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold sm:px-8 ${buttonColor}`}
          />
        </StickyBar>
      )}
    </div>
  );
}

/** İlk ölçüme kadar görünür sayılır ki çubuk sayfa açılırken yanıp sönmesin. */
function useIsVisible(target: RefObject<HTMLElement | null>): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!target.current) return;
    const observer = new IntersectionObserver((entries) => {
      const latest = entries.at(-1);
      if (latest) setVisible(latest.isIntersecting);
    });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [target]);

  return visible;
}
