"use client";

import { useEffect } from "react";
import { MessagePage, primaryButton } from "@/components/message-page";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main>
      <MessagePage
        title="Sayfa açılamadı"
        description="Beklenmeyen bir sorun oluştu. Tekrar denediğinde düzelebilir."
      >
        <button type="button" onClick={retry} className={primaryButton}>
          Tekrar dene
        </button>
      </MessagePage>
    </main>
  );
}
