import { products } from "@/data/products";
import { findProduct } from "@/lib/catalog";
import { CITIES, estimateDelivery } from "@/lib/delivery";
import {
  apiRoute,
  errorResponse,
  methodNotAllowed,
  parseQuery,
} from "@/lib/http";
import { deliveryQuerySchema } from "@/lib/schemas";

export const GET = apiRoute(async (request: Request) => {
  const query = parseQuery(request, deliveryQuerySchema);
  if (!query.ok) return query.response;

  const { sehir, urun } = query.data;
  const product = findProduct(products, urun);
  if (!product) return errorResponse(404, "Ürün bulunamadı.");

  return Response.json({
    city: { slug: sehir, name: CITIES[sehir].name },
    ...estimateDelivery({
      now: new Date(),
      city: sehir,
      fastDelivery: product.fastDelivery,
    }),
  });
});

const notAllowed = methodNotAllowed("GET");
export {
  notAllowed as POST,
  notAllowed as PUT,
  notAllowed as PATCH,
  notAllowed as DELETE,
};
