/** Rafta duran üç ürün biçimi. Adı, saran bağlantı ya da başlık söyler. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 40" aria-hidden="true" className={className}>
      <path d="M6 32V16a11 11 0 0 1 22 0v16z" className="fill-accent" />
      <circle cx="44" cy="21" r="11" className="fill-star" />
      <path
        d="M60 32V9a4 4 0 0 1 4-4h2a16 16 0 0 1 16 16v11z"
        className="fill-ink"
      />
      <rect y="35" width="88" height="4" rx="2" className="fill-ink" />
    </svg>
  );
}
