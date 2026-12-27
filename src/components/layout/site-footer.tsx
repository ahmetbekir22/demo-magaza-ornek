import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/catalog";
import { CATEGORY_SLUGS } from "@/lib/types";
import { listHref } from "@/lib/urls";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-line bg-mist text-sm">
      <div className="mx-auto grid max-w-7xl gap-8 px-3 py-8 sm:grid-cols-[2fr_1fr_1fr] sm:px-6">
        <div>
          <Logo className="h-8 w-auto" />
          <p className="mt-3 max-w-sm text-muted">
            Ürün kartı ve ürün detay sayfası için hazırlanmış bir çalışma. Ödeme
            alınmaz, sipariş oluşmaz.
          </p>
        </div>
        <FooterLinks
          title="Kategoriler"
          links={CATEGORY_SLUGS.map((slug) => ({
            label: CATEGORY_LABELS[slug],
            href: listHref({ kategori: slug }),
          }))}
        />
        <FooterLinks
          title="Site"
          links={[
            { label: "Tüm ürünler", href: "/" },
            { label: "Favorilerim", href: "/favoriler" },
            { label: "Sepetim", href: "/sepet" },
            { label: "API dokümanı", href: "/api-docs" },
          ]}
        />
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">
        Demo mağaza, ürünler ve yorumlar kurgusaldır
      </p>
    </footer>
  );
}

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={`Altbilgi, ${title}`}>
      <p className="font-bold">{title}</p>
      <ul className="mt-1">
        {links.map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-block py-1 text-muted hover:text-ink hover:underline"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
