import { SearchX } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, OriginBadge } from "@/components/ui/badge";
import { getRepositories } from "@/lib/services";

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export async function SearchResults({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const query = first(sp.q)?.trim().slice(0, 100);
  const cityId = first(sp.city) || undefined;
  const repos = getRepositories();

  const [results, cities, categories] = await Promise.all([
    repos.businesses.search({ query, cityId }),
    repos.cities.list(),
    repos.categories.list(),
  ]);

  return (
    <section aria-live="polite" className="mt-8">
      {repos.mode === "demo" && (
        <p className="mb-4 rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          Showing <strong className="font-medium text-ink">demo data</strong>. These are fictional sample records, not real businesses.
        </p>
      )}

      {results.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <SearchX size={28} aria-hidden="true" className="text-ink-faint" />
          <p className="font-medium">Not found in checked sources</p>
          <p className="max-w-sm text-sm text-ink-muted">
            Nothing matched{query ? ` “${query}”` : ""} in the sources currently connected. That does not mean it does not exist.
          </p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {results.map((b) => {
            const city = cities.find((c) => c.id === b.cityId);
            const cat = categories.find((c) => c.slug === b.categorySlug);
            return (
              <li key={b.id}>
                <Card className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-medium">{b.name}</h2>
                    <p className="text-sm text-ink-muted">
                      {[cat?.labels.en, b.locality, city?.name].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <OriginBadge origin={b.provenance.origin} />
                    {b.verification === "unverified" && <Badge>Unverified</Badge>}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
