import { cookies } from "next/headers";
import type { CartItem } from "./cart";
import {
  parseCart,
  parseFavorites,
  serializeCart,
  serializeFavorites,
} from "./cookie-format";

// Okuma her yerde, yazma yalnızca route handler içinde çalışır.

const CART_COOKIE = "rafta_sepet";
const FAVORITES_COOKIE = "rafta_favoriler";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;

export async function readCart(): Promise<CartItem[]> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}

export async function writeCart(items: CartItem[]): Promise<void> {
  (await cookies()).set(CART_COOKIE, serializeCart(items), COOKIE_OPTIONS);
}

export async function readFavorites(): Promise<string[]> {
  return parseFavorites((await cookies()).get(FAVORITES_COOKIE)?.value);
}

export async function writeFavorites(slugs: string[]): Promise<void> {
  (await cookies()).set(
    FAVORITES_COOKIE,
    serializeFavorites(slugs),
    COOKIE_OPTIONS,
  );
}
