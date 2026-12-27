"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ChevronIcon, CloseIcon } from "@/components/icons";
import { useImageStrip } from "@/components/use-image-strip";
import type { ProductImage } from "@/lib/types";

const control =
  "grid size-11 place-items-center rounded-full border border-line bg-white hover:border-ink disabled:opacity-35";

/**
 * Tarayıcının kendi <dialog> öğesi: odağı içeride tutmayı, Escape ile
 * kapanmayı ve arkadaki sayfayı devre dışı bırakmayı kendisi yapar.
 */
export function FullscreenGallery({
  images,
  label,
  initialIndex,
  onClose,
}: {
  images: ProductImage[];
  label: string;
  initialIndex: number;
  onClose: (lastIndex: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { stripRef, active, show, handleScroll, handleArrowKeys } =
    useImageStrip<HTMLDivElement>(images.length, initialIndex);

  useEffect(() => {
    const element = dialog.current;
    const strip = stripRef.current;
    if (!element || !strip) return;
    element.showModal();
    strip.scrollTo({
      left: initialIndex * strip.clientWidth,
      behavior: "instant",
    });
    return () => element.close();
  }, [initialIndex, stripRef]);

  function close() {
    // Önce kapanır: açıkken arkadaki düğme odak alamaz.
    dialog.current?.close();
    onClose(active);
  }

  return (
    <dialog
      ref={dialog}
      aria-label={`${label}, tam ekran görseller`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={(event) => {
        // Arkadaki galeri de ok tuşlarını dinler, ona ulaşmasın.
        event.stopPropagation();
        handleArrowKeys(event);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-white text-ink"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-3">
          <p role="status" className="font-medium tabular-nums">
            {active + 1} / {images.length}
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Tam ekranı kapat"
            className={control}
          >
            <CloseIcon />
          </button>
        </div>

        <div
          ref={stripRef}
          role="group"
          tabIndex={0}
          aria-label="Görseller, ok tuşlarıyla gezilir"
          onScroll={handleScroll}
          className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none"
        >
          {images.map((image) => (
            <Image
              key={image.src}
              src={image.src}
              alt={image.alt}
              width={600}
              height={800}
              draggable={false}
              className="size-full shrink-0 snap-center snap-always object-contain"
            />
          ))}
        </div>

        <div className="flex justify-center gap-3 p-3">
          <button
            type="button"
            onClick={() => show(active - 1)}
            disabled={active === 0}
            aria-label="Önceki görsel"
            className={control}
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={() => show(active + 1)}
            disabled={active === images.length - 1}
            aria-label="Sonraki görsel"
            className={control}
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
