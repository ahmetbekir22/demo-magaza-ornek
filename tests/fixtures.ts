import type { Product } from "@/lib/types";

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    slug: "gomlek",
    name: "Gömlek",
    brand: "Marka",
    category: "giyim",
    description: "",
    features: [],
    price: 10_000,
    lowestPrice30Days: 10_000,
    cartDiscountPercent: 0,
    fastDelivery: false,
    colors: [
      {
        slug: "mavi",
        name: "Mavi",
        hex: "#0000ff",
        images: [],
        sizes: [
          { size: "S", stock: 2 },
          { size: "M", stock: 50 },
          { size: "L", stock: 0 },
        ],
      },
    ],
    ...overrides,
  };
}

/** Tek renkli, bedensiz ürün. */
export function makeSimpleProduct(
  slug: string,
  price: number,
  stock = 50,
  overrides: Partial<Product> = {},
): Product {
  return makeProduct({
    slug,
    price,
    colors: [
      {
        slug: "mavi",
        name: "Mavi",
        hex: "#0000ff",
        images: [],
        sizes: [{ size: "std", stock }],
      },
    ],
    ...overrides,
  });
}
