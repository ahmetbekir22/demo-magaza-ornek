import { discountPercent, formatPrice, isLowestIn30Days } from "@/lib/pricing";
import type { ProductListItem } from "@/lib/shop";

/** Kartta küçük, detay sayfasında büyük. */
export function PriceBlock({
  item,
  size = "small",
}: {
  item: ProductListItem;
  size?: "small" | "large";
}) {
  const percent = discountPercent(item);
  const large = size === "large";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-2">
        {percent > 0 && (
          <span
            className={`rounded-sm bg-deal font-bold text-white ${large ? "px-2 py-1 text-base" : "px-1 py-0.5 text-xs"}`}
          >
            %{percent}
            <span className="sr-only"> indirim</span>
          </span>
        )}
        <p>
          {item.oldPrice !== undefined && percent > 0 && (
            <>
              <span className="sr-only">Eski fiyat</span>
              <s
                className={`block leading-tight text-muted ${large ? "text-sm" : "text-xs"}`}
              >
                {formatPrice(item.oldPrice)}
              </s>
            </>
          )}
          <span
            className={`block leading-tight font-bold tabular-nums ${large ? "text-2xl" : "text-base"}`}
          >
            {formatPrice(item.price)}
          </span>
        </p>
      </div>
      {isLowestIn30Days(item) && percent > 0 && (
        <p className={`mt-1 text-muted ${large ? "text-sm" : "text-xs"}`}>
          Son 30 günün en düşük fiyatı
        </p>
      )}
      {item.cartDiscountPercent > 0 && (
        <p
          className={`font-semibold text-saving ${large ? "mt-2 border-t border-dashed border-line pt-2 text-base" : "mt-1 text-xs"}`}
        >
          Sepette %{item.cartDiscountPercent} indirim{" "}
          <span
            className={`font-bold whitespace-nowrap ${large ? "text-xl" : "text-sm"}`}
          >
            {formatPrice(item.cartPrice)}
          </span>
        </p>
      )}
    </div>
  );
}
