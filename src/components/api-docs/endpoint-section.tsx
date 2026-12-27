import {
  type ApiEndpoint,
  type ApiField,
  endpointFields,
} from "@/lib/api-docs";
import { TryPanel } from "./try-panel";

const PLACE_LABELS: Record<ApiField["in"], string> = {
  path: "adres",
  query: "sorgu",
  body: "gövde",
};

function allowedValues(field: ApiField): string[] {
  return (field.schema.enum ?? []).map(String);
}

function describeType({ schema }: ApiField): string {
  const names: Record<string, string> = {
    string: "metin",
    integer: "tam sayı",
    number: "sayı",
    boolean: "true / false",
  };
  const type = typeof schema.type === "string" ? schema.type : "string";
  return names[type] ?? "metin";
}

export function EndpointSection({ endpoint }: { endpoint: ApiEndpoint }) {
  const fields = endpointFields(endpoint);
  const headingId = `${endpoint.id}-baslik`;

  return (
    <section
      id={endpoint.id}
      aria-labelledby={headingId}
      className="scroll-mt-4 rounded-2xl border border-line"
    >
      <div className="border-b border-line p-4">
        <h2 id={headingId} className="text-lg font-bold">
          {endpoint.summary}
        </h2>
        <p className="mt-1 font-mono text-sm break-all">
          <span className="font-bold text-accent">{endpoint.method}</span>{" "}
          {endpoint.path}
        </p>
        <p className="mt-2 max-w-prose text-sm text-muted">
          {endpoint.description}
        </p>
      </div>

      {fields.length > 0 && (
        <dl className="divide-y divide-line border-b border-line px-4 text-sm">
          {fields.map((field) => (
            <div key={field.name} className="py-3 sm:flex sm:gap-4">
              <dt className="shrink-0 sm:w-44">
                <code className="font-bold">{field.name}</code>
                <span className="block text-xs text-muted">
                  {PLACE_LABELS[field.in]}, {describeType(field)},{" "}
                  {field.required ? "zorunlu" : "isteğe bağlı"}
                </span>
              </dt>
              <dd className="min-w-0 max-sm:mt-1">
                {field.description}
                {allowedValues(field).length > 0 && (
                  <span className="block text-muted">
                    {allowedValues(field).join(", ")}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="border-b border-line p-4 text-sm">
        <h3 className="font-bold">Yanıtlar</h3>
        <ul className="mt-2 space-y-1">
          <li>
            <code className="mr-2 font-bold text-saving">200</code>Başarılı
          </li>
          {Object.entries(endpoint.errors).map(([status, description]) => (
            <li key={status}>
              <code className="mr-2 font-bold text-warning">{status}</code>
              {description}
            </li>
          ))}
        </ul>
        <details className="mt-3">
          <summary className="cursor-pointer font-semibold text-accent">
            Örnek yanıt
          </summary>
          <pre
            tabIndex={0}
            role="region"
            aria-label={`${endpoint.summary}, örnek yanıt`}
            className="mt-2 max-h-80 overflow-auto rounded-xl bg-mist p-3 text-xs"
          >
            {JSON.stringify(endpoint.response.example(), null, 2)}
          </pre>
        </details>
      </div>

      <TryPanel
        method={endpoint.method}
        path={endpoint.path}
        title={endpoint.summary}
        params={fields
          .filter((field) => field.in !== "body")
          .map((field) => ({
            name: field.name,
            in: field.in,
            required: field.required,
            options: allowedValues(field),
            initial:
              endpoint.pathParams?.find(({ name }) => name === field.name)
                ?.example ??
              endpoint.query?.example[field.name] ??
              "",
          }))}
        initialBody={
          endpoint.body ? JSON.stringify(endpoint.body.example, null, 2) : null
        }
      />
    </section>
  );
}
