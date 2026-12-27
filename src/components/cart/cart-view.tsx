"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessagePage, primaryButton } from "@/components/message-page";
import {
  publishCart,
  readPublishedCart,
  useCart,
} from "@/components/shop-store";
import type { CartResponse } from "@/lib/cart";
import { readCartRequest } from "@/lib/shop-client";
import { CartLineItem } from "./cart-line-item";
import { CartTotals } from "./cart-totals";

/**
 * Tutarları hiç hesaplamaz: her adet değişikliğinde API sepeti baştan
 * fiyatlayıp döner, burada yalnızca gösterilir.
 */
export function CartView({ initialCart }: { initialCart: CartResponse }) {
  const cart = useCart(initialCart);
  const heading = useRef<HTMLHeadingElement>(null);
  const [announcement, setAnnouncement] = useState("");

  // Sepet başka bir sekmede değişmiş olabilir; depodaki kayıt tazelenir.
  useEffect(() => {
    if (readPublishedCart() === null) return;
    void readCartRequest().then((result) => {
      if (result.ok) publishCart(result.data);
    });
  }, []);

  function handleRemoved(name: string) {
    setAnnouncement(`${name} sepetten çıkarıldı`);
    // Silinen satırla birlikte odak kaybolmasın.
    heading.current?.focus();
  }

  const isEmpty = cart.lines.length === 0;

  return (
    <>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-2xl font-semibold tracking-tight outline-none"
      >
        Sepetim
        {!isEmpty && (
          <span className="ml-3 text-sm font-normal tracking-normal text-muted">
            {cart.itemCount} ürün
          </span>
        )}
      </h1>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {isEmpty ? (
        <MessagePage
          heading="h2"
          title="Sepetin boş"
          description="Beğendiğin ürünleri karttan ya da ürün sayfasından ekleyebilirsin."
        >
          <Link href="/" className={primaryButton}>
            Ürünlere göz at
          </Link>
        </MessagePage>
      ) : (
        <div className="mt-4 grid items-start gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
          <ul className="min-w-0 divide-y divide-line border-y border-line">
            {cart.lines.map((line) => (
              <CartLineItem
                key={line.sku}
                line={line}
                onRemoved={() => handleRemoved(line.name)}
              />
            ))}
          </ul>
          <CartTotals cart={cart} />
        </div>
      )}
    </>
  );
}
