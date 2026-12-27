"use client";

import Image from "next/image";
import { useId } from "react";
import { colorStock } from "@/lib/catalog";
import type { ColorVariant } from "@/lib/types";

export function ColorPicker({
  colors,
  value,
  onChange,
  variant = "swatch",
}: {
  colors: ColorVariant[];
  value: string;
  onChange: (slug: string) => void;
  /** Kartta renk noktası, detay sayfasında ürünün o renkteki resmi. */
  variant?: "swatch" | "image";
}) {
  const name = useId();

  return (
    <fieldset
      className={variant === "image" ? "flex flex-wrap gap-2" : "-ml-1.5 flex"}
    >
      <legend className="sr-only">Renk</legend>
      {colors.map((color) => {
        const soldOut = colorStock(color) === 0;
        return (
          <label
            key={color.slug}
            title={soldOut ? `${color.name} (tükendi)` : color.name}
            className={
              variant === "image"
                ? "relative block"
                : "grid size-8 place-items-center"
            }
          >
            <input
              type="radio"
              name={name}
              value={color.slug}
              checked={color.slug === value}
              onChange={() => onChange(color.slug)}
              className="peer sr-only"
            />
            {variant === "image" ? (
              <ColorImage color={color} soldOut={soldOut} />
            ) : (
              <span
                aria-hidden="true"
                style={{ backgroundColor: color.hex }}
                className="relative size-4.5 overflow-hidden rounded-full border border-ink/30 ring-offset-2 peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent"
              >
                {soldOut && (
                  <span className="absolute top-1/2 -left-1 h-0.5 w-7 -translate-y-1/2 -rotate-45 bg-white shadow-[0_0_0_1px_var(--color-ink)]" />
                )}
              </span>
            )}
            <span className="sr-only">
              {color.name}
              {soldOut ? ", tükendi" : ""}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

function ColorImage({
  color,
  soldOut,
}: {
  color: ColorVariant;
  soldOut: boolean;
}) {
  const [image] = color.images;
  return (
    <span
      aria-hidden="true"
      className="block overflow-hidden rounded-xl border-2 border-line peer-checked:border-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-muted"
    >
      {image && (
        <Image
          src={image.src}
          alt=""
          width={48}
          height={64}
          className={`h-16 w-12 object-cover ${soldOut ? "opacity-40" : ""}`}
        />
      )}
    </span>
  );
}
