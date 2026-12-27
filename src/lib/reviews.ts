import type { Rating, Review } from "./types";

export const REVIEWS_PER_PAGE = 5;

export const REVIEW_SORT_OPTIONS = [
  "yeni",
  "puan-azalan",
  "puan-artan",
] as const;
export type ReviewSort = (typeof REVIEW_SORT_OPTIONS)[number];

export const REVIEW_SORT_LABELS: Record<ReviewSort, string> = {
  yeni: "En yeni",
  "puan-azalan": "En yüksek puan",
  "puan-artan": "En düşük puan",
};

export type ReviewSummary = {
  count: number;
  /** Tek ondalığa yuvarlanmış ortalama. Yorum yoksa 0. */
  average: number;
  distribution: Record<Rating, number>;
};

export function reviewsOf(reviews: Review[], productSlug: string): Review[] {
  return reviews.filter((review) => review.productSlug === productSlug);
}

export function summarizeReviews(reviews: Review[]): ReviewSummary {
  const distribution: Record<Rating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  for (const review of reviews) {
    distribution[review.rating] += 1;
    total += review.rating;
  }
  const count = reviews.length;
  const average = count === 0 ? 0 : Math.round((total * 10) / count) / 10;
  return { count, average, distribution };
}

export type ReviewQuery = { rating?: Rating; sort?: ReviewSort; page?: number };

export type ReviewPage = {
  items: Review[];
  /** Filtreye uyan toplam yorum */
  total: number;
  page: number;
  hasMore: boolean;
};

export function queryReviews(
  reviews: Review[],
  { rating, sort = "yeni", page = 1 }: ReviewQuery,
): ReviewPage {
  const matches = rating
    ? reviews.filter((review) => review.rating === rating)
    : [...reviews];

  // Puanı eşit olan yorumlarda yeni olan önce gelir.
  matches.sort((a, b) => {
    const byRating =
      sort === "puan-azalan"
        ? b.rating - a.rating
        : sort === "puan-artan"
          ? a.rating - b.rating
          : 0;
    return byRating || b.date.localeCompare(a.date);
  });

  const end = page * REVIEWS_PER_PAGE;
  return {
    items: matches.slice(end - REVIEWS_PER_PAGE, end),
    total: matches.length,
    page,
    hasMore: end < matches.length,
  };
}
