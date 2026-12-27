import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { products } from "@/data/products";
import { summarizeCart, toCartResponse } from "@/lib/cart";
import { readCart } from "@/lib/session";

export const metadata: Metadata = { title: "Sepetim" };

export default async function CartPage() {
  const cart = toCartResponse(summarizeCart(products, await readCart()));

  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <CartView initialCart={cart} />
    </main>
  );
}
