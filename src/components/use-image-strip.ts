"use client";

import { type KeyboardEvent, type UIEvent, useRef, useState } from "react";

/**
 * Yatay kayan görsel şeridi: kart, detay galerisi ve tam ekran aynı davranışı
 * kullanır. Hangi görselin gösterildiği hep şeridin konumundan okunur.
 */
export function useImageStrip<T extends HTMLElement>(
  imageCount: number,
  initialIndex = 0,
) {
  const stripRef = useRef<T>(null);
  const [active, setActive] = useState(initialIndex);

  function show(index: number) {
    const strip = stripRef.current;
    if (!strip) return;
    const target = Math.min(imageCount - 1, Math.max(0, index));
    strip.scrollTo({ left: target * strip.clientWidth, behavior: "instant" });
  }

  function handleScroll({ currentTarget }: UIEvent<T>) {
    const { scrollLeft, clientWidth } = currentTarget;
    if (clientWidth > 0) setActive(Math.round(scrollLeft / clientWidth));
  }

  function handleArrowKeys(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    show(active + (event.key === "ArrowRight" ? 1 : -1));
  }

  return { stripRef, active, show, handleScroll, handleArrowKeys };
}
