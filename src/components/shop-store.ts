"use client";

import { useSyncExternalStore } from "react";
import type { CartResponse } from "@/lib/cart";

/**
 * Bu ziyarette yapılan sepet ve favori değişiklikleri. İlk değer her zaman
 * sunucudan gelir; burada kayıt varsa onun önüne geçer. Böylece başlıktaki
 * sayı ve kalpler, sayfa sunucudan yeniden istenmeden güncellenir.
 */
let cart: CartResponse | null = null;
const favorites = new Map<string, boolean>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify() {
  for (const listener of listeners) listener();
}

export function publishCart(next: CartResponse) {
  cart = next;
  notify();
}

export function publishFavorite(slug: string, favorite: boolean) {
  favorites.set(slug, favorite);
  notify();
}

/** Bu ziyarette sepet hiç değişmediyse null. */
export function readPublishedCart(): CartResponse | null {
  return cart;
}

export function useCart(initial: CartResponse): CartResponse {
  return useSyncExternalStore(
    subscribe,
    () => cart ?? initial,
    () => initial,
  );
}

export function useCartCount(initial: number): number {
  return useSyncExternalStore(
    subscribe,
    () => cart?.itemCount ?? initial,
    () => initial,
  );
}

export function useIsFavorite(slug: string, initial: boolean): boolean {
  return useSyncExternalStore(
    subscribe,
    () => favorites.get(slug) ?? initial,
    () => initial,
  );
}
