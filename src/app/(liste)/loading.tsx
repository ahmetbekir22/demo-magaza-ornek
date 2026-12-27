import { ProductGrid } from "@/components/listing/product-grid";

const PLACEHOLDERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
      <p role="status" className="sr-only">
        Ürünler yükleniyor
      </p>
      <div
        aria-hidden="true"
        className="grid gap-6 motion-safe:animate-pulse lg:grid-cols-[12rem_1fr] lg:gap-8"
      >
        <div className="h-52 rounded-xl bg-mist max-lg:hidden" />
        <div>
          <div className="mb-3 h-10 rounded-xl bg-mist" />
          <ProductGrid>
            {PLACEHOLDERS.map((id) => (
              <li key={id} className="rounded-2xl border border-line">
                <div className="aspect-3/4 bg-mist" />
                <div className="p-2.5">
                  <div className="h-4 rounded-xl bg-mist" />
                  <div className="mt-2 h-4 w-2/3 rounded-xl bg-mist" />
                  <div className="mt-4 h-10 rounded-xl bg-mist" />
                </div>
              </li>
            ))}
          </ProductGrid>
        </div>
      </div>
    </main>
  );
}
