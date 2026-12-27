"use client";

import { useSyncExternalStore } from "react";
import type { CartResponse } from "@/lib/cart";
import { applyFavoriteChanges } from "@/lib/favorites";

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
  // Silip eklemek, kaydı değişiklik sırasının sonuna alır.
  favorites.delete(slug);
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

/** Güncel favoriler, eskiden yeniye. */
export function useFavoriteSlugs(initial: string[]): string[] {
  // Her okumada yeni dizi dönmek sonsuz çizime yol açar; metin karşılaştırılır.
  const joined = useSyncExternalStore(
    subscribe,
    () => applyFavoriteChanges(initial, favorites).join(","),
    () => initial.join(","),
  );
  return joined === "" ? [] : joined.split(",");
}
