import { products } from "@/data/products";
import {
  addToCart,
  type CartChange,
  type CartItem,
  quantityLimitMessage,
  setQuantity,
  summarizeCart,
  toCartResponse,
} from "@/lib/cart";
import {
  apiRoute,
  errorResponse,
  methodNotAllowed,
  parseBody,
} from "@/lib/http";
import { addToCartSchema, setQuantitySchema } from "@/lib/schemas";
import { readCart, writeCart } from "@/lib/session";

export const GET = apiRoute(async () => {
  return cartResponse(await readCart());
});

/** Satırdaki adede ekler. */
export const POST = apiRoute(async (request: Request) => {
  const body = await parseBody(request, addToCartSchema);
  if (!body.ok) return body.response;

  const { sku, quantity } = body.data;
  return saveChange(addToCart(products, await readCart(), sku, quantity));
});

/** Satırın adedini belirler, 0 siler. */
export const PATCH = apiRoute(async (request: Request) => {
  const body = await parseBody(request, setQuantitySchema);
  if (!body.ok) return body.response;

  const { sku, quantity } = body.data;
  return saveChange(setQuantity(products, await readCart(), sku, quantity));
});

function cartResponse(items: CartItem[]) {
  return Response.json(toCartResponse(summarizeCart(products, items)));
}

async function saveChange(change: CartChange) {
  if (change.ok) {
    await writeCart(change.items);
    return cartResponse(change.items);
  }
  switch (change.reason) {
    case "not_found":
      return errorResponse(404, "Ürün bulunamadı.");
    case "invalid_quantity":
      return errorResponse(400, "Geçersiz adet.");
    case "limit_exceeded":
      return errorResponse(409, quantityLimitMessage(change.max));
  }
}

const notAllowed = methodNotAllowed("GET", "POST", "PATCH");
export { notAllowed as PUT, notAllowed as DELETE };
