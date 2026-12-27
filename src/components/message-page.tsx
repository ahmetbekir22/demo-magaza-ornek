import type { ReactNode } from "react";

/** Boş, hata ve bulunamadı durumlarının ortak düzeni. */
export function MessagePage({
  title,
  description,
  heading: Heading = "h1",
  children,
}: {
  title: string;
  description: string;
  heading?: "h1" | "h2";
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <Heading className="text-xl font-semibold">{title}</Heading>
      <p className="mt-2 text-muted">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

export const primaryButton =
  "inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 font-bold text-white hover:bg-accent-dark";
