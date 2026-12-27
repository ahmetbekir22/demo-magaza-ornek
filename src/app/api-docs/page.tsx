import type { Metadata } from "next";
import { EndpointSection } from "@/components/api-docs/endpoint-section";
import { apiEndpoints } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "API dokümanı",
  description: "Demo Mağaza API uçları, parametreleri ve canlı deneme",
};

export default function ApiDocsPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
      <h1 className="text-2xl font-bold">API dokümanı</h1>
      <p className="mt-2 max-w-prose text-muted">
        Mağazanın kullandığı uçlar. Alanlar, isteği doğrulayan şemalardan
        üretilir. Tutarlar kuruş cinsindendir; hatalar{" "}
        <code className="text-ink">{'{ "error": "mesaj" }'}</code> gövdesiyle
        döner.
      </p>
      <p className="mt-2">
        <a
          href="/api/openapi.json"
          className="font-semibold text-cobalt underline"
        >
          OpenAPI 3.1 dosyası
        </a>
      </p>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Uçlar" className="lg:sticky lg:top-4">
          <ul className="border-l border-line text-sm">
            {apiEndpoints.map((endpoint) => (
              <li key={endpoint.id}>
                <a
                  href={`#${endpoint.id}`}
                  className="block px-3 py-2 hover:bg-mist"
                >
                  {endpoint.summary}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-10">
          {apiEndpoints.map((endpoint) => (
            <EndpointSection key={endpoint.id} endpoint={endpoint} />
          ))}
        </div>
      </div>
    </main>
  );
}
