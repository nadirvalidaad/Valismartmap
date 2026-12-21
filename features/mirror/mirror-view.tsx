import Link from "next/link";
import { Card } from "@/components/ui/card";
import { computeCityCoverage, explainCategory } from "@/features/mirror/coverage";
import { getRepositories } from "@/lib/services";
import { cn } from "@/lib/utils/cn";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

function href(city: string, category?: string) {
  const sp = new URLSearchParams({ city });
  if (category) sp.set("category", category);
  return `/mirror?${sp.toString()}`;
}

function Bar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <span className="block h-2 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
      <span className="block h-full rounded-full bg-signal-400" style={{ width: `${pct}%` }} />
    </span>
  );
}

export async function MirrorView({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const repos = getRepositories();
  const [cities, categories, businesses] = await Promise.all([
    repos.cities.list(),
    repos.categories.list(),
    repos.businesses.search({ limit: 5000 }),
  ]);
  if (cities.length === 0) {
    return <p className="mt-8 text-sm text-ink-muted">Information not yet available: no cities are loaded.</p>;
  }

  const cityId = cities.some((c) => c.id === first(sp.city)) ? first(sp.city)! : cities[0].id;
  const city = cities.find((c) => c.id === cityId)!;
  const cov = computeCityCoverage(city, businesses, categories);
  const all = cities.map((c) => computeCityCoverage(c, businesses, categories));
  const maxCat = Math.max(0, ...cov.byCategory.map((c) => c.count));
  const maxCity = Math.max(0, ...all.map((c) => c.recordCount));
  const catSlug = first(sp.category);
  const selected = categories.find((c) => c.slug === catSlug);
  const explanation = selected ? explainCategory(cov, businesses, selected.slug, selected.labels.en) : null;

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 items-center rounded-full border px-3 text-sm transition-colors",
      active ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink",
    );

  return (
    <div className="mt-6 space-y-6">
      {repos.mode === "demo" && (
        <p className="rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          <strong className="font-medium text-ink">Demo data:</strong> {businesses.length} fictional sample records. This is a test of the
          coverage logic, not a picture of any real city. Businesses you add in this browser are not included.
        </p>
      )}

      <nav aria-label="Choose city" className="flex flex-wrap gap-2">
        {cities.map((c) => (
          <Link key={c.id} href={href(c.id)} className={chip(c.id === cityId)} aria-current={c.id === cityId ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>

      <Card>
        <h2 className="text-xl font-semibold">{cov.cityName}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-ink-muted">Records checked</dt><dd className="text-lg font-semibold">{cov.recordCount}</dd></div>
          <div><dt className="text-ink-muted">Data confidence</dt><dd className="text-lg font-semibold">{cov.confidence}</dd></div>
          <div><dt className="text-ink-muted">Verified</dt><dd className="text-lg font-semibold">{cov.byVerification.verified}</dd></div>
          <div><dt className="text-ink-muted">Demo samples</dt><dd className="text-lg font-semibold">{Math.round(cov.demoShare * 100)}%</dd></div>
        </dl>
        <p className="mt-3 text-xs text-ink-muted">
          Confidence is a simple heuristic based only on how many records we hold. It does not measure accuracy.
        </p>
      </Card>

      <section aria-labelledby="cat-h">
        <h2 id="cat-h" className="text-lg font-semibold">Category coverage</h2>
        {cov.byCategory.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">Information not yet available: no records for this city.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {cov.byCategory.map((c) => (
              <li key={c.slug} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
                <span className="truncate">{c.label}</span>
                <Bar value={c.count} max={maxCat} />
                <span className="text-right tabular-nums">{c.count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="gap-h">
        <h2 id="gap-h" className="text-lg font-semibold">Not found in checked sources</h2>
        <p className="mt-1 text-sm text-ink-muted">Tap a category to see what can and cannot be said about it.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {cov.gaps.length === 0 && <span className="text-sm text-ink-muted">Every category has at least one record.</span>}
          {cov.gaps.map((c) => (
            <Link key={c.slug} href={href(cityId, c.slug)} className={chip(c.slug === catSlug)}>{c.label}</Link>
          ))}
        </div>
        {explanation && selected && (
          <Card className="mt-4">
            <h3 className="font-medium">{selected.labels.en}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {explanation.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="mt-3 text-xs text-ink-muted">Rule-based summary from the records above. Not AI-generated.</p>
          </Card>
        )}
      </section>

      <section aria-labelledby="loc-h">
        <h2 id="loc-h" className="text-lg font-semibold">Localities</h2>
        {cov.byLocality.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">Information not yet available.</p>
        ) : (
          <ul className="mt-2 text-sm">
            {cov.byLocality.map((l) => (
              <li key={l.locality} className="flex justify-between border-b border-line py-1.5"><span>{l.locality}</span><span className="tabular-nums">{l.count}</span></li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="fresh-h">
        <h2 id="fresh-h" className="text-lg font-semibold">Freshness</h2>
        <p className="mt-2 text-sm text-ink-muted">
          {cov.freshness.checked} record(s) have a last-checked date
          {cov.freshness.oldest ? ` (oldest ${cov.freshness.oldest}, newest ${cov.freshness.newest})` : ""}; {cov.freshness.neverChecked} have never been checked.
        </p>
      </section>

      <section aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="text-lg font-semibold">All cities: records held</h2>
        <ul className="mt-3 space-y-2">
          {all.map((c) => (
            <li key={c.cityId} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
              <Link href={href(c.cityId)} className="truncate hover:underline">{c.cityName}</Link>
              <Bar value={c.recordCount} max={maxCity} />
              <span className="text-right tabular-nums">{c.recordCount}</span>
            </li>
          ))}
        </ul>
      </section>

      <aside aria-label="Limitations" className="rounded-md border border-line-strong p-4 text-sm text-ink-muted">
        <h2 className="font-medium text-ink">Limitations</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Counts reflect only the records in this app, not everything that exists in the city.</li>
          <li>&ldquo;Not found in checked sources&rdquo; is not the same as &ldquo;does not exist&rdquo;.</li>
          <li>No live data sources, satellite data or AI are connected yet.</li>
        </ul>
      </aside>
    </div>
  );
}
