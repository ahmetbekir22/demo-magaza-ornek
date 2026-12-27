import Link from "next/link";
import { MessagePage, primaryButton } from "@/components/message-page";

export default function NotFound() {
  return (
    <main>
      <MessagePage
        title="Bu sayfa bulunamadı"
        description="Adres yanlış olabilir ya da sayfa henüz hazır değildir."
      >
        <Link href="/" className={primaryButton}>
          Ürünlere dön
        </Link>
      </MessagePage>
    </main>
  );
}
