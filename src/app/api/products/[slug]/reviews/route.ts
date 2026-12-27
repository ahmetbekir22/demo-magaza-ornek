import { products } from "@/data/products";
import { reviews } from "@/data/reviews";
import { findProduct } from "@/lib/catalog";
import {
  apiRoute,
  errorResponse,
  methodNotAllowed,
  parseQuery,
} from "@/lib/http";
import { queryReviews, reviewsOf, summarizeReviews } from "@/lib/reviews";
import { reviewQuerySchema } from "@/lib/schemas";

type Context = { params: Promise<{ slug: string }> };

export const GET = apiRoute(async (request: Request, { params }: Context) => {
  const query = parseQuery(request, reviewQuerySchema);
  if (!query.ok) return query.response;

  const { slug } = await params;
  if (!findProduct(products, slug)) {
    return errorResponse(404, "Ürün bulunamadı.");
  }

  const { puan, sirala, sayfa } = query.data;
  const productReviews = reviewsOf(reviews, slug);
  return Response.json({
    ...queryReviews(productReviews, {
      rating: puan,
      sort: sirala,
      page: sayfa,
    }),
    // Özet filtreden etkilenmez, hep bütün yorumları anlatır.
    summary: summarizeReviews(productReviews),
  });
});

const notAllowed = methodNotAllowed("GET");
export {
  notAllowed as POST,
  notAllowed as PUT,
  notAllowed as PATCH,
  notAllowed as DELETE,
};
