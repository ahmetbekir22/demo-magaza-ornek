import Image from "next/image";
import Link from "next/link";
import { products } from "@/data/products";
import { findProduct } from "@/lib/catalog";
import { productHref } from "@/lib/urls";

/** Süzülmemiş listenin üstündeki tanıtım bandı; detay sayfasına götürür. */
export function HeroBanner({ slug }: { slug: string }) {
  const product = findProduct(products, slug);
  if (!product) return null;

  return (
    <section
      aria-label="Öne çıkan ürün"
      className="mb-6 flex items-center justify-between gap-4 overflow-hidden rounded-3xl bg-blush pl-5 sm:pl-12"
    >
      <div className="min-w-0 py-5 sm:py-8">
        <p className="text-xs font-semibold text-accent sm:text-sm">
          {product.brand}
        </p>
        <p className="mt-1 text-lg leading-tight font-semibold sm:text-4xl">
          {product.name}
        </p>
        <p className="mt-2 text-sm text-muted max-sm:hidden">
          {product.colors.length} renk seçeneği
          {product.cartDiscountPercent > 0 &&
            `, sepette %${product.cartDiscountPercent} indirim`}
        </p>
        <Link
          href={productHref(product.slug, {})}
          className="mt-3 inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-accent sm:mt-5"
        >
          Ürünü incele
        </Link>
      </div>
      <div className="flex shrink-0 gap-3 self-stretch py-3 pr-3 sm:gap-4 sm:py-5 sm:pr-8">
        {product.colors.map((color, index) => (
          <Image
            key={color.slug}
            src={color.images[0].src}
            alt=""
            width={600}
            height={800}
            loading="eager"
            className={`h-32 w-24 rounded-2xl bg-white object-cover shadow-card sm:h-52 sm:w-39 ${index === 0 ? "" : index === 1 ? "max-md:hidden" : "max-lg:hidden"}`}
          />
        ))}
      </div>
    </section>
  );
}
