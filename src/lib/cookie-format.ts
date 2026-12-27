import type { CartItem } from "./cart";

// Çerez yaklaşık 4 KB ile sınırlıdır. JSON'daki tırnak ve ayraçlar çerezde
// üçer karaktere şiştiği için kodlanmadan yazılabilen "." ve "~" kullanılır:
// keten-gomlek--lacivert--M.2~seramik-kupa--krem--std.1
const ITEM_SEPARATOR = "~";
const CART_ITEM = /^([A-Za-z0-9-]+)\.(\d{1,3})$/;
const SLUG = /^[a-z0-9-]+$/;

export function serializeCart(items: CartItem[]): string {
  return items
    .map((item) => `${item.sku}.${item.quantity}`)
    .join(ITEM_SEPARATOR);
}

/** Çerez kullanıcının elindedir: bozuk parçalar atlanır, hata fırlatılmaz. */
export function parseCart(value: string | undefined): CartItem[] {
  const quantities = new Map<string, number>();
  for (const part of (value ?? "").split(ITEM_SEPARATOR)) {
    const [, sku, digits] = CART_ITEM.exec(part) ?? [];
    const quantity = Number(digits);
    if (sku && quantity > 0) quantities.set(sku, quantity);
  }
  return [...quantities].map(([sku, quantity]) => ({ sku, quantity }));
}

export function serializeFavorites(slugs: string[]): string {
  return slugs.join(ITEM_SEPARATOR);
}

export function parseFavorites(value: string | undefined): string[] {
  const slugs = (value ?? "")
    .split(ITEM_SEPARATOR)
    .filter((slug) => SLUG.test(slug));
  return [...new Set(slugs)];
}
