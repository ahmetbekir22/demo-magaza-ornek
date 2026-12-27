import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { products } from "@/data/products";
import { findProduct } from "@/lib/catalog";

type Props = { children: ReactNode; params: Promise<{ slug: string }> };

/**
 * Ürün kontrolü burada, çünkü layout loading.tsx'in dışında kalır. Sayfanın
 * içinde olsaydı yükleniyor ekranı 200 koduyla gitmiş olur, 404 dönemezdi.
 */
export default async function ProductLayout({ children, params }: Props) {
  const { slug } = await params;
  if (!findProduct(products, slug)) notFound();
  return children;
}
