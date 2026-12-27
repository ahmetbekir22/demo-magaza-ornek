"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import { useAddToCart } from "@/components/use-add-to-cart";
import { buildSku, colorStock, hasSizes, NO_SIZE } from "@/lib/catalog";
import type { ColorVariant } from "@/lib/types";

export function QuickAdd({
  slug,
  name,
  color,
  productSoldOut,
}: {
  slug: string;
  name: string;
  color: ColorVariant;
  productSoldOut: boolean;
}) {
  const panelId = useId();
  const mainButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { pending, feedback, add, clearFeedback } = useAddToCart();

  const sized = hasSizes(color);
  const soldOut = colorStock(color) === 0;

  useEffect(() => {
    if (open) {
      panel.current
        ?.querySelector<HTMLButtonElement>("[data-size]:not(:disabled)")
        ?.focus();
    }
  }, [open]);

  function closePanel() {
    setOpen(false);
    mainButton.current?.focus();
  }

  function addSize(size: string) {
    if (open) closePanel();
    void add(buildSku({ slug, color: color.slug, size }));
  }

  if (soldOut) {
    return (
      <button
        type="button"
        disabled
        className="h-10 w-full rounded-full bg-mist text-sm font-bold text-muted"
      >
        {productSoldOut ? "Tükendi" : "Bu renk tükendi"}
      </button>
    );
  }

  return (
    <div className="relative">
      {open && (
        <div
          ref={panel}
          id={panelId}
          role="group"
          aria-label={`${name}, beden seç`}
          onKeyDown={(event) => {
            if (event.key === "Escape") closePanel();
          }}
          className="absolute inset-x-0 bottom-0 z-10 rounded-2xl border border-line bg-white p-2 shadow-lg"
        >
          <div className="flex items-center justify-between pl-1">
            <p className="text-sm font-semibold">Beden seç</p>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Beden seçimini kapat"
              className="grid size-9 place-items-center rounded-full hover:bg-mist"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {color.sizes.map(({ size, stock }) => (
              <button
                key={size}
                type="button"
                data-size={size}
                disabled={stock === 0}
                onClick={() => addSize(size)}
                aria-label={
                  stock === 0
                    ? `${size}, tükendi`
                    : `${size} beden, sepete ekle`
                }
                className="h-10 rounded-full border border-line text-sm font-semibold enabled:hover:border-accent enabled:hover:text-accent disabled:bg-mist disabled:text-muted disabled:line-through"
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {feedback?.kind === "error" && (
        <p className="mb-2 text-xs font-medium text-warning">
          {feedback.message}
        </p>
      )}
      <button
        ref={mainButton}
        type="button"
        aria-disabled={pending}
        aria-expanded={sized ? open : undefined}
        aria-controls={sized && open ? panelId : undefined}
        onClick={() => {
          if (pending) return;
          if (sized) {
            clearFeedback();
            setOpen(true);
          } else {
            addSize(NO_SIZE);
          }
        }}
        className={`h-10 w-full rounded-full border text-sm font-bold ${feedback?.kind === "added" ? "border-saving bg-saving text-white" : "border-accent text-accent hover:bg-accent hover:text-white"}`}
      >
        {pending
          ? "Ekleniyor"
          : feedback?.kind === "added"
            ? "Sepete eklendi"
            : "Sepete ekle"}
      </button>
      <p role="status" className="sr-only">
        {feedback?.kind === "added" && `${name} sepete eklendi`}
        {feedback?.kind === "error" && feedback.message}
      </p>
    </div>
  );
}
