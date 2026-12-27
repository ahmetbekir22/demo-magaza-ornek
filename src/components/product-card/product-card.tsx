import { PriceBlock } from "@/components/price-block";
import { RatingLine } from "@/components/rating-line";
import type { ProductListItem } from "@/lib/shop";
import { CardInteractive } from "./card-interactive";

/**
 * Sunucuda çizilir. Renge bağlı kısım istemci bileşenindedir; renkten
 * etkilenmeyen puan ve fiyat ona hazır HTML olarak verilir.
 */
export function ProductCard({
  item,
  isFavorite,
  heading = "h2",
}: {
  item: ProductListItem;
  isFavorite: boolean;
  /** Kart bir alt başlığın altındaysa "h3". */
  heading?: "h2" | "h3";
}) {
  return (
    <CardInteractive
      product={{
        slug: item.slug,
        name: item.name,
        brand: item.brand,
        fastDelivery: item.fastDelivery,
        colors: item.colors,
      }}
      isFavorite={isFavorite}
      heading={heading}
      rating={<RatingLine rating={item.rating} />}
      price={<PriceBlock item={item} />}
    />
  );
}
