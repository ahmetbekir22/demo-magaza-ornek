import { products } from "@/data/products";
import { findProduct } from "@/lib/catalog";
import { setFavorite } from "@/lib/favorites";
import {
  apiRoute,
  errorResponse,
  methodNotAllowed,
  parseBody,
} from "@/lib/http";
import { favoriteSchema } from "@/lib/schemas";
import { readFavorites, writeFavorites } from "@/lib/session";

export const PUT = apiRoute(async (request: Request) => {
  const body = await parseBody(request, favoriteSchema);
  if (!body.ok) return body.response;

  const { slug, favorite } = body.data;
  if (!findProduct(products, slug)) {
    return errorResponse(404, "Ürün bulunamadı.");
  }

  const favorites = setFavorite(await readFavorites(), slug, favorite);
  await writeFavorites(favorites);
  return Response.json({ favorites });
});

const notAllowed = methodNotAllowed("PUT");
export {
  notAllowed as GET,
  notAllowed as POST,
  notAllowed as PATCH,
  notAllowed as DELETE,
};
