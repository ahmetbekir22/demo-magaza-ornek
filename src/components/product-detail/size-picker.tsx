"use client";

import { type Ref, useId } from "react";
import type { SizeStock } from "@/lib/types";

export function SizePicker({
  ref,
  sizes,
  value,
  onChange,
}: {
  ref: Ref<HTMLFieldSetElement>;
  sizes: SizeStock[];
  value: string | null;
  onChange: (size: string) => void;
}) {
  const name = useId();

  return (
    <fieldset ref={ref}>
      <legend>
        <span className="text-muted">Beden:</span>{" "}
        <span className="font-semibold">{value ?? "Seçilmedi"}</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {sizes.map(({ size, stock }) => (
          <label
            key={size}
            title={stock === 0 ? "Tükendi" : undefined}
            className="relative has-disabled:cursor-not-allowed"
          >
            <input
              type="radio"
              name={name}
              value={size}
              checked={size === value}
              disabled={stock === 0}
              onChange={() => onChange(size)}
              className="peer sr-only"
            />
            <span className="grid h-11 min-w-13 place-items-center rounded-full border border-line px-3 font-bold peer-checked:border-accent peer-checked:bg-accent/8 peer-checked:text-accent peer-enabled:hover:border-ink peer-disabled:bg-mist peer-disabled:text-muted peer-disabled:line-through peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {size}
            </span>
            {stock === 0 && <span className="sr-only">, tükendi</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
