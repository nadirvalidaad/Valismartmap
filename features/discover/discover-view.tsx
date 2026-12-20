import Link from "next/link";
import { SearchX } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BusinessCard } from "@/features/business/business-card";
import { getRepositories } from "@/lib/services";
import { cn } from "@/lib/utils/cn";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

function href(city?: string, category?: string) {
  const sp = new URLSearchParams();
  if (city) sp.set("city", city);
  if (category) sp.set("category", category);
  const qs = sp.toString();
  return qs ? `/discover?${qs}` : "/discover";
}

export async function DiscoverView({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const cityId = first(sp.city);
  const categorySlug = first(sp.category);
  const repos = getRepositories();
  const [cities, categories, results] = await Promise.all([
    repos.cities.list(),
    repos.categories.list(),
    repos.businesses.search({ cityId, categorySlug }),
  ]);

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 items-center rounded-full border px-3 text-sm transition-colors",
      active ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink",
    );

  return (
    <>
      {repos.mode === "demo" && (
        <p className="mt-6 rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          Showing <strong className="font-medium text-ink">demo data</strong>: fictional sample records, not real businesses.
        </p>
      )}

      <section aria-label="Filter by city" className="mt-6">
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-faint">City</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href={href(undefined, categorySlug)} className={chip(!cityId)} aria-current={!cityId ? "true" : undefined}>Anywhere</Link>
          {cities.map((c) => (
            <Link key={c.id} href={href(c.id, categorySlug)} className={chip(cityId === c.id)} aria-current={cityId === c.id ? "true" : undefined}>
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Filter by category" className="mt-5">
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-faint">Category</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href={href(cityId)} className={chip(!categorySlug)} aria-current={!categorySlug ? "true" : undefined}>All</Link>
          {categories.map((c) => (
            <Link key={c.slug} href={href(cityId, c.slug)} className={chip(categorySlug === c.slug)} aria-current={categorySlug === c.slug ? "true" : undefined}>
              {c.labels.en}
            </Link>
          ))}
        </div>
      </section>

      <section aria-live="polite" className="mt-8">
        {results.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 py-10 text-center">
            <SearchX size={28} aria-hidden="true" className="text-ink-faint" />
            <p className="font-medium">Not found in checked sources</p>
            <p className="max-w-sm text-sm text-ink-muted">
              No records match these filters in the sources currently connected. That does not mean none exist.
            </p>
          </Card>
        ) : (
          <>
            <p className="mb-3 text-sm text-ink-muted">{results.length} record{results.length === 1 ? "" : "s"} in connected sources</p>
            <ul className="space-y-3">
              {results.map((b) => (
                <li key={b.id} className="relative">
                  <BusinessCard business={b} cities={cities} categories={categories} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
