export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <p role="status" className="sr-only">
        Sepet yükleniyor
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-8 w-32 rounded-xl bg-mist" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
          <div className="space-y-4">
            <div className="h-32 bg-mist" />
            <div className="h-32 bg-mist" />
          </div>
          <div className="h-56 rounded-md bg-mist" />
        </div>
      </div>
    </main>
  );
}
