import type { CartResponse } from "@/lib/cart";
import { formatPrice } from "@/lib/pricing";

export function CartTotals({ cart }: { cart: CartResponse }) {
  return (
    <section
      aria-labelledby="ozet"
      className="rounded-2xl border border-line/70 p-5 shadow-card lg:sticky lg:top-4"
    >
      <h2 id="ozet" className="font-semibold">
        Sipariş özeti
      </h2>
      <dl className="mt-3 space-y-2 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <dt>Ara toplam</dt>
          <dd>{formatPrice(cart.subtotal)}</dd>
        </div>
        {cart.discount > 0 && (
          <div className="flex justify-between gap-4 text-saving">
            <dt>Sepet indirimi</dt>
            <dd>-{formatPrice(cart.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>Kargo</dt>
          <dd>
            {cart.shipping === 0 ? "Ücretsiz" : formatPrice(cart.shipping)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <dt className="text-base font-semibold">Toplam</dt>
          <dd className="text-xl font-bold">{formatPrice(cart.total)}</dd>
        </div>
      </dl>
      <p role="status" className="mt-3 text-sm">
        {cart.remainingForFreeShipping > 0 ? (
          <>
            <strong>{formatPrice(cart.remainingForFreeShipping)}</strong> daha
            eklersen kargo ücretsiz.
          </>
        ) : (
          <span className="font-medium text-saving">Kargon ücretsiz.</span>
        )}
      </p>
      <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
        Bu bir demo mağaza, ödeme adımı yok.
      </p>
    </section>
  );
}
