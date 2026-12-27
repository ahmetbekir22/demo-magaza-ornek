export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <p role="status" className="sr-only">
        Ürün yükleniyor
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-5 w-40 rounded-xl bg-mist" />
        <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="aspect-3/4 bg-mist" />
          <div>
            <div className="h-8 w-3/4 rounded-xl bg-mist" />
            <div className="mt-3 h-5 w-1/3 rounded-xl bg-mist" />
            <div className="mt-6 h-10 w-1/2 rounded-xl bg-mist" />
            <div className="mt-8 h-12 rounded-md bg-mist" />
          </div>
        </div>
      </div>
    </main>
  );
}
