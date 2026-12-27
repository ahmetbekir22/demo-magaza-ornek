import { products } from "@/data/products";
import { reviews } from "@/data/reviews";
import { type ProductQuery, queryProducts } from "./catalog";
import { cartUnitPrice } from "./pricing";
import { reviewsOf, summarizeReviews } from "./reviews";
import type { Product } from "./types";

// Saf fonksiyonları demo verisine bağlar. API ve sayfalar aynı yolu kullanır.

export type ProductListItem = Product & {
  cartPrice: number;
  rating: { average: number; count: number };
};

export function toListItem(product: Product): ProductListItem {
  const { average, count } = summarizeReviews(reviewsOf(reviews, product.slug));
  return {
    ...product,
    cartPrice: cartUnitPrice(product),
    rating: { average, count },
  };
}

export function listProducts(query: ProductQuery): ProductListItem[] {
  const averageRating = (slug: string) =>
    summarizeReviews(reviewsOf(reviews, slug)).average;
  return queryProducts(products, query, averageRating).map(toListItem);
}
