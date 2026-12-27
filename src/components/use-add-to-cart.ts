"use client";

import { useEffect, useState } from "react";
import { publishCart } from "@/components/shop-store";
import { addToCartRequest } from "@/lib/shop-client";

const FEEDBACK_MS = 2500;

type Feedback = { kind: "added" } | { kind: "error"; message: string };

export function useAddToCart() {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (feedback?.kind !== "added") return;
    const timer = setTimeout(() => setFeedback(null), FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function add(sku: string) {
    if (pending) return;
    setPending(true);
    setFeedback(null);
    const result = await addToCartRequest(sku);
    setPending(false);
    if (result.ok) {
      publishCart(result.data);
      setFeedback({ kind: "added" });
    } else {
      setFeedback({ kind: "error", message: result.error });
    }
  }

  return {
    pending,
    feedback,
    add,
    showError: (message: string) => setFeedback({ kind: "error", message }),
    clearFeedback: () => setFeedback(null),
  };
}
