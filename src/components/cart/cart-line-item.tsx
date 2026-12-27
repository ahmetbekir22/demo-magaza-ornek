"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { publishCart } from "@/components/shop-store";
import { type CartResponse, quantityLimitMessage } from "@/lib/cart";
import { formatPrice } from "@/lib/pricing";
import { setQuantityRequest } from "@/lib/shop-client";
import { productHref } from "@/lib/urls";

type Line = CartResponse["lines"][number];

export function CartLineItem({
  line,
  onRemoved,
}: {
  line: Line;
  onRemoved: () => void;
}) {
  // Basılan adet hemen görünür; tutarlar sunucunun cevabıyla değişir.
  const [requested, setRequested] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastRequest = useRef(0);

  const quantity = requested ?? line.quantity;
  const pending = requested !== null;
  const atLimit = quantity >= line.maxQuantity;

  async function change(next: number) {
    lastRequest.current += 1;
    const id = lastRequest.current;
    setRequested(next);
    setError(null);
    const result = await setQuantityRequest(line.sku, next);
    if (result.ok) publishCart(result.data);
    // Art arda basıldıysa yalnızca son isteğin sonucu bekleme durumunu bitirir.
    if (id === lastRequest.current) {
      setRequested(null);
      if (!result.ok) setError(result.error);
    }
    if (result.ok && next === 0) onRemoved();
  }

  return (
    <li className="flex gap-3 py-4 sm:gap-5">
      {line.image && (
        <Image
          src={line.image.src}
          alt=""
          width={96}
          height={128}
          className="aspect-3/4 w-20 shrink-0 self-start bg-mist object-cover sm:w-24"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-sm leading-5 sm:text-base">
            <Link
              href={productHref(line.slug, {
                color: line.color.slug,
                size: line.size ?? undefined,
              })}
              className="hover:underline"
            >
              <span className="font-semibold">{line.brand}</span> {line.name}
            </Link>
          </h2>
          <button
            type="button"
            aria-disabled={pending}
            onClick={() => {
              if (!pending) void change(0);
            }}
            aria-label={`Sil: ${line.name}, ${line.color.name}${line.size ? `, ${line.size}` : ""}`}
            className="-mt-2.5 -mr-2 h-10 shrink-0 rounded-md px-2 text-sm font-medium text-muted underline hover:text-ink"
          >
            Sil
          </button>
        </div>
        <p className="text-sm text-muted">
          {line.color.name}
          {line.size && `, ${line.size} beden`}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div
            role="group"
            aria-label={`${line.name} adedi`}
            className="flex items-center rounded-full border border-line"
          >
            <StepButton
              label="Adedi azalt"
              disabled={quantity <= 1}
              onClick={() => change(quantity - 1)}
            >
              <MinusIcon className="size-4" />
            </StepButton>
            <span
              role="status"
              className="w-8 text-center font-semibold tabular-nums"
            >
              {quantity}
            </span>
            <StepButton
              label="Adedi artır"
              disabled={atLimit}
              onClick={() => change(quantity + 1)}
            >
              <PlusIcon className="size-4" />
            </StepButton>
          </div>

          <p
            aria-busy={pending}
            className={`text-right tabular-nums ${pending ? "opacity-50" : ""}`}
          >
            {line.lineTotal < line.lineSubtotal && (
              <>
                <span className="sr-only">İndirimsiz tutar</span>
                <s className="mr-2 text-sm text-muted">
                  {formatPrice(line.lineSubtotal)}
                </s>
              </>
            )}
            <span className="font-bold whitespace-nowrap">
              {formatPrice(line.lineTotal)}
            </span>
          </p>
        </div>

        {error ? (
          <p role="alert" className="mt-2 text-sm font-medium text-warning">
            {error}
          </p>
        ) : (
          atLimit && (
            <p className="mt-2 text-sm text-muted">
              {quantityLimitMessage(line.maxQuantity)}
            </p>
          )
        )}
      </div>
    </li>
  );
}

/** aria-disabled: sınıra gelince düğme odağı kaybetmez. */
function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) onClick();
      }}
      className="grid size-11 place-items-center rounded-full hover:bg-mist aria-disabled:cursor-not-allowed aria-disabled:text-muted aria-disabled:opacity-50 aria-disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
