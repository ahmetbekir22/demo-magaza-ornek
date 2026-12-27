"use client";

import Image from "next/image";
import { type PointerEvent, useRef, useState } from "react";
import { ExpandIcon } from "@/components/icons";
import { useImageStrip } from "@/components/use-image-strip";
import type { ProductImage } from "@/lib/types";
import { FullscreenGallery } from "./fullscreen-gallery";

const ZOOM = 2.2;

export function DetailGallery({
  images,
  label,
}: {
  images: ProductImage[];
  label: string;
}) {
  const { stripRef, active, show, handleScroll, handleArrowKeys } =
    useImageStrip<HTMLDivElement>(images.length);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<string | null>(null);
  const expandButton = useRef<HTMLButtonElement>(null);

  /** Büyütülen görsel, farenin gösterdiği noktayı yerinde tutar. */
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  }

  return (
    <div
      onKeyDown={handleArrowKeys}
      className="flex min-w-0 flex-col gap-2 sm:flex-row-reverse sm:gap-3 "
    >
      <div className="relative min-w-0 flex-1">
        <div
          ref={stripRef}
          role="group"
          tabIndex={0}
          aria-label={`${label} görselleri, ok tuşlarıyla gezilir`}
          onScroll={handleScroll}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setZoomOrigin(null)}
          // Fare ve dokunma için kısayol; klavye sağ alttaki düğmeyi kullanır.
          onClick={() => setFullscreen(true)}
          className="flex aspect-5/6 cursor-zoom-in sm:aspect-3/4 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl border border-line bg-mist scrollbar-none"
        >
          {images.map((image, index) => (
            <div
              key={image.src}
              className="size-full shrink-0 snap-start snap-always overflow-hidden"
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={600}
                height={800}
                loading={index === 0 ? "eager" : "lazy"}
                draggable={false}
                style={
                  zoomOrigin && index === active
                    ? {
                        transform: `scale(${ZOOM})`,
                        transformOrigin: zoomOrigin,
                      }
                    : undefined
                }
                className="size-full object-cover"
              />
            </div>
          ))}
        </div>
        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-2 py-1 text-sm leading-none font-medium tabular-nums"
        >
          {active + 1} / {images.length}
        </p>
        <button
          ref={expandButton}
          type="button"
          onClick={() => setFullscreen(true)}
          aria-label="Tam ekran aç"
          className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-white/90 hover:bg-white"
        >
          <ExpandIcon />
        </button>
      </div>

      <ul className="flex gap-2 sm:w-18 sm:shrink-0 sm:flex-col">
        {images.map((image, index) => (
          <li key={image.src} className="w-12 sm:w-full">
            <button
              type="button"
              onClick={() => show(index)}
              aria-label={`${index + 1}. görseli göster`}
              aria-pressed={index === active}
              className="block w-full border-b-4 border-line hover:border-muted aria-pressed:border-ink"
            >
              <Image
                src={image.src}
                alt=""
                width={72}
                height={96}
                className="aspect-3/4 w-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {fullscreen && (
        <FullscreenGallery
          images={images}
          label={label}
          initialIndex={active}
          onClose={(lastIndex) => {
            setFullscreen(false);
            show(lastIndex);
            expandButton.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
