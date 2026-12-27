"use client";

import { useRouter } from "next/navigation";

/** Her seçeneğin adresi sunucuda hazırlanır; bileşen yalnızca oraya gider. */
export function LinkSelect({
  label,
  value,
  options,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string }[];
}) {
  const router = useRouter();

  return (
    <label className="flex min-w-0 items-center gap-2 text-sm">
      <span className="text-muted max-sm:sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => {
          const selected = options.find(
            (option) => option.value === event.target.value,
          );
          if (selected) router.push(selected.href, { scroll: false });
        }}
        className="h-10 min-w-0 rounded-full border border-line bg-white pr-9 pl-4 shadow-card font-semibold max-sm:h-11 max-sm:w-full"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
