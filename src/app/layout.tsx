import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-open-sans",
});

export const metadata: Metadata = {
  title: { default: "Demo Mağaza", template: "%s | Demo Mağaza" },
  description: "Ürün kartı ve ürün detay sayfası demosu",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={openSans.variable}>
      <body className="flex min-h-dvh flex-col bg-white font-sans text-ink antialiased">
        <a
          href="#icerik"
          className="sr-only rounded bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30"
        >
          İçeriğe geç
        </a>
        <SiteHeader />
        <div id="icerik" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
