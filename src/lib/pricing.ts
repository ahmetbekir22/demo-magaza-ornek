import type { Product } from "./types";

const formatter = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 74990 -> "749,90 TL" */
export function formatPrice(kurus: number): string {
  return `${formatter.format(kurus / 100)} TL`;
}

/**
 * Sepette geçerli birim fiyat. Yuvarlama adet başına yapılır; böylece kartta
 * yazan "sepette" fiyatı ile sepetteki satır toplamı her adette tutar.
 */
export function cartUnitPrice(
  product: Pick<Product, "price" | "cartDiscountPercent">,
): number {
  const discount = Math.round(
    (product.price * product.cartDiscountPercent) / 100,
  );
  return product.price - discount;
}

/** Eski fiyata göre indirim yüzdesi. İndirimi olduğundan büyük göstermemek için aşağı yuvarlanır. */
export function discountPercent(
  product: Pick<Product, "price" | "oldPrice">,
): number {
  if (product.oldPrice === undefined || product.oldPrice <= product.price) {
    return 0;
  }
  return Math.floor(
    ((product.oldPrice - product.price) * 100) / product.oldPrice,
  );
}

export function isLowestIn30Days(
  product: Pick<Product, "price" | "lowestPrice30Days">,
): boolean {
  return product.price <= product.lowestPrice30Days;
}
