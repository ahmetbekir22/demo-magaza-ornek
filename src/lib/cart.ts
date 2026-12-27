import { findVariant, NO_SIZE, type Variant } from "./catalog";
import { cartUnitPrice } from "./pricing";
import type { ColorVariant, Product, ProductImage } from "./types";

export const MAX_PER_LINE = 10;
export const SHIPPING_FEE = 6_990;
export const FREE_SHIPPING_THRESHOLD = 75_000;

/** Çerezde duran tek şey budur; fiyat ve stok her seferinde katalogdan okunur. */
export type CartItem = { sku: string; quantity: number };

export type CartChange =
  | { ok: true; items: CartItem[] }
  | { ok: false; reason: "not_found" | "invalid_quantity" }
  | { ok: false; reason: "limit_exceeded"; max: number };

export function maxQuantity(stock: number): number {
  return Math.max(0, Math.min(MAX_PER_LINE, stock));
}

export function quantityLimitMessage(max: number): string {
  if (max === 0) return "Bu ürün tükendi.";
  if (max === MAX_PER_LINE) {
    return `Bir üründen en fazla ${MAX_PER_LINE} adet alabilirsin.`;
  }
  return `Bu üründen stokta yalnızca ${max} adet var.`;
}

/** Satırın adedini belirler. 0 satırı siler. */
export function setQuantity(
  products: Product[],
  items: CartItem[],
  sku: string,
  quantity: number,
): CartChange {
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { ok: false, reason: "invalid_quantity" };
  }
  // Katalogdan kalkmış bir ürün de sepetten silinebilmeli.
  if (quantity === 0) {
    return { ok: true, items: items.filter((item) => item.sku !== sku) };
  }

  const variant = findVariant(products, sku);
  if (!variant) return { ok: false, reason: "not_found" };

  const max = maxQuantity(variant.size.stock);
  if (quantity > max) return { ok: false, reason: "limit_exceeded", max };

  const exists = items.some((item) => item.sku === sku);
  return {
    ok: true,
    items: exists
      ? items.map((item) => (item.sku === sku ? { sku, quantity } : item))
      : [...items, { sku, quantity }],
  };
}

/** Satırdaki adede ekler. */
export function addToCart(
  products: Product[],
  items: CartItem[],
  sku: string,
  quantity: number,
): CartChange {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, reason: "invalid_quantity" };
  }
  const current = items.find((item) => item.sku === sku)?.quantity ?? 0;
  return setQuantity(products, items, sku, current + quantity);
}

export type CartLine = Variant & {
  quantity: number;
  maxQuantity: number;
  unitPrice: number;
  /** Sepet indiriminden önceki satır tutarı */
  lineSubtotal: number;
  lineTotal: number;
};

export type CartSummary = {
  lines: CartLine[];
  itemCount: number;
  /** Sepet indirimi öncesi ara toplam */
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  remainingForFreeShipping: number;
};

/**
 * Çerezdeki satırları güncel katalogla fiyatlar. Kalkan veya tükenen ürün
 * düşer, stoğu azalan ürünün adedi stoğa iner.
 */
export function summarizeCart(
  products: Product[],
  items: CartItem[],
): CartSummary {
  const lines = items.flatMap((item): CartLine[] => {
    const variant = findVariant(products, item.sku);
    if (!variant) return [];
    const max = maxQuantity(variant.size.stock);
    const quantity = Math.min(item.quantity, max);
    if (quantity < 1) return [];
    const unitPrice = cartUnitPrice(variant.product);
    return [
      {
        ...variant,
        quantity,
        maxQuantity: max,
        unitPrice,
        lineSubtotal: variant.product.price * quantity,
        lineTotal: unitPrice * quantity,
      },
    ];
  });

  const sum = (value: (line: CartLine) => number) =>
    lines.reduce((total, line) => total + value(line), 0);

  const subtotal = sum((line) => line.lineSubtotal);
  const discounted = sum((line) => line.lineTotal);
  const isFree = lines.length === 0 || discounted >= FREE_SHIPPING_THRESHOLD;
  const shipping = isFree ? 0 : SHIPPING_FEE;

  return {
    lines,
    itemCount: sum((line) => line.quantity),
    subtotal,
    discount: subtotal - discounted,
    shipping,
    total: discounted + shipping,
    remainingForFreeShipping: isFree ? 0 : FREE_SHIPPING_THRESHOLD - discounted,
  };
}

function firstImage(color: ColorVariant): ProductImage | null {
  return color.images[0] ?? null;
}

/** API'nin döndürdüğü sepet. Ürünün tamamı yerine satırda gösterilecek alanlar. */
export function toCartResponse({ lines, ...totals }: CartSummary) {
  return {
    ...totals,
    lines: lines.map((line) => ({
      sku: line.sku,
      slug: line.product.slug,
      name: line.product.name,
      brand: line.product.brand,
      color: { slug: line.color.slug, name: line.color.name },
      size: line.size.size === NO_SIZE ? null : line.size.size,
      image: firstImage(line.color),
      price: line.product.price,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      maxQuantity: line.maxQuantity,
      lineSubtotal: line.lineSubtotal,
      lineTotal: line.lineTotal,
    })),
  };
}

export type CartResponse = ReturnType<typeof toCartResponse>;
