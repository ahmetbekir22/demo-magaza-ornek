"use client";

import { type FormEvent, useState } from "react";
import { publishCart } from "@/components/shop-store";
import { readCartRequest } from "@/lib/shop-client";

type Param = {
  name: string;
  in: "path" | "query" | "body";
  required: boolean;
  options: string[];
  initial: string;
};

type Result =
  | { kind: "response"; status: number; ms: number; body: string }
  | { kind: "failed" };

const fieldClass =
  "h-10 w-full rounded-xl border border-line bg-white px-2 text-sm";

function buildUrl(path: string, params: Param[], values: FormData): string {
  let url = path;
  const query = new URLSearchParams();
  for (const param of params) {
    const value = String(values.get(param.name) ?? "").trim();
    if (param.in === "path") {
      url = url.replace(`{${param.name}}`, encodeURIComponent(value));
    } else if (value) {
      query.set(param.name, value);
    }
  }
  return query.size > 0 ? `${url}?${query}` : url;
}

export function TryPanel({
  method,
  path,
  title,
  params,
  initialBody,
}: {
  method: string;
  path: string;
  title: string;
  params: Param[];
  initialBody: string | null;
}) {
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    const url = buildUrl(path, params, values);
    setSentUrl(url);
    setPending(true);
    const startedAt = performance.now();
    try {
      // Gövde olduğu gibi gider ki bozuk JSON'un yanıtı da denenebilsin.
      const response = await fetch(url, {
        method,
        ...(initialBody !== null && {
          headers: { "Content-Type": "application/json" },
          body: String(values.get("govde") ?? ""),
        }),
      });
      const payload: unknown = await response.json();
      setResult({
        kind: "response",
        status: response.status,
        ms: Math.round(performance.now() - startedAt),
        body: JSON.stringify(payload, null, 2),
      });
      // Deneme gerçek sepeti değiştirir; başlıktaki sayı da güncellensin.
      if (response.ok && method !== "GET" && path === "/api/cart") {
        const cart = await readCartRequest();
        if (cart.ok) publishCart(cart.data);
      }
    } catch {
      setResult({ kind: "failed" });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label={`Dene: ${title}`} className="p-4">
      <h3 className="text-sm font-bold">Dene</h3>
      {params.length > 0 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {params.map((param) => (
            <label key={param.name} className="block text-sm">
              <span className="mb-1 block text-muted">
                {param.name}
                {param.required && " (zorunlu)"}
              </span>
              {param.options.length > 0 ? (
                <select
                  name={param.name}
                  defaultValue={param.initial}
                  className={fieldClass}
                >
                  <option value="">Boş</option>
                  {param.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={param.name}
                  defaultValue={param.initial}
                  required={param.in === "path"}
                  className={fieldClass}
                />
              )}
            </label>
          ))}
        </div>
      )}
      {initialBody !== null && (
        <label className="mt-3 block text-sm">
          <span className="mb-1 block text-muted">Gövde (JSON)</span>
          <textarea
            name="govde"
            defaultValue={initialBody}
            rows={4}
            spellCheck={false}
            className="w-full rounded-xl border border-line p-2 font-mono text-sm"
          />
        </label>
      )}
      <button
        type="submit"
        aria-disabled={pending}
        className="mt-3 h-10 rounded-full bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-dark"
      >
        {pending ? "Gönderiliyor" : "İsteği gönder"}
      </button>

      <div role="status">
        {result?.kind === "failed" && (
          <p className="mt-3 text-sm font-medium text-warning">
            Sunucuya ulaşılamadı, tekrar dene.
          </p>
        )}
        {result?.kind === "response" && (
          <p className="mt-3 text-sm break-all">
            <span
              className={`font-bold ${result.status < 400 ? "text-saving" : "text-warning"}`}
            >
              {result.status}
            </span>{" "}
            <span className="text-muted">
              {method} {sentUrl}, {result.ms} ms
            </span>
          </p>
        )}
      </div>
      {result?.kind === "response" && (
        <pre
          tabIndex={0}
          role="region"
          aria-label={`${title}, yanıt gövdesi`}
          className="mt-2 max-h-96 overflow-auto rounded-xl bg-mist p-3 text-xs"
        >
          {result.body}
        </pre>
      )}
    </form>
  );
}
