import { ProductGrid } from "@/components/listing/product-grid";

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <p role="status" className="sr-only">
        Favoriler yükleniyor
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mb-4 h-8 w-40 rounded-xl bg-mist" />
        <ProductGrid>
          {[1, 2, 3, 4].map((id) => (
            <li key={id} className="h-96 rounded-2xl bg-mist" />
          ))}
        </ProductGrid>
      </div>
    </main>
  );
}
