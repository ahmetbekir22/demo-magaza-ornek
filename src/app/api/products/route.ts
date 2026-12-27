import { apiRoute, methodNotAllowed, parseQuery } from "@/lib/http";
import { productQuerySchema } from "@/lib/schemas";
import { listProducts } from "@/lib/shop";

export const GET = apiRoute(async (request: Request) => {
  const query = parseQuery(request, productQuerySchema);
  if (!query.ok) return query.response;

  const { ara, kategori, sirala } = query.data;
  const items = listProducts({ search: ara, category: kategori, sort: sirala });
  return Response.json({ items, total: items.length });
});

const notAllowed = methodNotAllowed("GET");
export {
  notAllowed as POST,
  notAllowed as PUT,
  notAllowed as PATCH,
  notAllowed as DELETE,
};
