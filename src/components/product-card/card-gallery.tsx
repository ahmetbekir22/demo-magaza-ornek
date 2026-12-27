"use client";

import Image from "next/image";
import Link from "next/link";
import type { PointerEvent } from "react";
import { useImageStrip } from "@/components/use-image-strip";
import { imageIndexAt } from "@/lib/gallery";
import type { ProductImage } from "@/lib/types";

/**
 * Görseller yatay kayan bir şeritte durur. Dokunmatikte şeridi tarayıcı
 * kaydırır; fare ve klavye aynı şeridi kodla kaydırır. Gösterge her durumda
 * tek kaynaktan, şeridin konumundan okunur.
 */
export function CardGallery({
  images,
  href,
  label,
  dimmed,
}: {
  images: ProductImage[];
  href: string;
  label: string;
  dimmed: boolean;
}) {
  const { stripRef, active, show, handleScroll, handleArrowKeys } =
    useImageStrip<HTMLSpanElement>(images.length);

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    show(imageIndexAt(event.clientX - box.left, box.width, images.length));
  }

  return (
    <Link
      href={href}
      aria-label={`${label} görselleri`}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") show(0);
      }}
      onKeyDown={handleArrowKeys}
      className="block"
    >
      <span
        ref={stripRef}
        // Ok tuşlarını saran bağlantı dinler; şerit ayrı bir sekme durağı olmasın.
        tabIndex={-1}
        onScroll={handleScroll}
        className={`flex aspect-3/4 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-t-2xl bg-mist scrollbar-none ${dimmed ? "opacity-55" : ""}`}
      >
        {images.map((image, index) => (
          <Image
            key={image.src}
            src={image.src}
            alt={image.alt}
            width={600}
            height={800}
            loading={index === 0 ? "eager" : "lazy"}
            draggable={false}
            className="size-full shrink-0 snap-start snap-always object-cover"
          />
        ))}
      </span>
      {/* Her parça bir görsel, dolu olan gösterilen görsel. */}
      <span aria-hidden="true" className="flex gap-1 px-2.5 pt-2">
        {images.map((image, index) => (
          <span
            key={image.src}
            className={`h-1 flex-1 rounded-full ${index === active ? "bg-accent" : "bg-line"}`}
          />
        ))}
      </span>
    </Link>
  );
}
