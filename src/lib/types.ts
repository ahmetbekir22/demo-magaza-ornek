export const CATEGORY_SLUGS = ["giyim", "canta", "ayakkabi", "ev"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type ProductImage = { src: string; alt: string };

export type SizeStock = {
  /** URL ve SKU'da geçen değer. Bedensiz üründe "std". */
  size: string;
  stock: number;
};

export type ColorVariant = {
  slug: string;
  name: string;
  hex: string;
  images: ProductImage[];
  sizes: SizeStock[];
};

/** Bütün tutarlar kuruş cinsinden tam sayıdır. */
export type Product = {
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  description: string;
  features: string[];
  price: number;
  oldPrice?: number;
  /** Son 30 günde uygulanan en düşük fiyat. */
  lowestPrice30Days: number;
  /** Yalnızca sepette uygulanan indirim yüzdesi. */
  cartDiscountPercent: number;
  fastDelivery: boolean;
  colors: ColorVariant[];
};

export type Rating = 1 | 2 | 3 | 4 | 5;

export type Review = {
  id: string;
  productSlug: string;
  author: string;
  rating: Rating;
  /** YYYY-MM-DD */
  date: string;
  text: string;
};
