import Link from "next/link";
import { Card } from "@/components/ui/card";
import { MAX_COMPARE, buildComparison, parseIds, toggleId } from "@/features/business/compare";
import { getRepositories } from "@/lib/services";
import { cn } from "@/lib/utils/cn";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const href = (ids: string[]) => (ids.length ? `/business/compare?ids=${ids.join(",")}` : "/business/compare");

export async function CompareView({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const repos = getRepositories();
  const [cities, categories, all] = await Promise.all([repos.cities.list(), repos.categories.list(), repos.businesses.search({ limit: 5000 })]);
  const ids = parseIds(first(sp.ids), new Set(all.map((b) => b.id)));
  const chosen = ids.map((id) => all.find((b) => b.id === id)!);
  const rows = buildComparison(chosen, cities, categories);
  const full = ids.length >= MAX_COMPARE;

  return (
    <div className="mt-6 space-y-6">
      {repos.mode === "demo" && (
        <p className="rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          <strong className="font-medium text-ink">Demo data:</strong> fictional sample records. Businesses you added in this browser are not listed here.
        </p>
      )}

      <section aria-labelledby="pick-h">
        <h2 id="pick-h" className="text-lg font-semibold">Choose up to {MAX_COMPARE} businesses ({ids.length} selected)</h2>
        <ul className="mt-3 space-y-2">
          {all.map((b) => {
            const on = ids.includes(b.id);
            const disabled = !on && full;
            const city = cities.find((c) => c.id === b.cityId)?.name;
            return (
              <li key={b.id} className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2 text-sm">
                <span>{b.name}<span className="block text-xs text-ink-muted">{[b.locality, city].filter(Boolean).join(" · ")}</span></span>
                {disabled ? (
                  <span className="text-xs text-ink-faint">Limit reached</span>
                ) : (
                  <Link
                    href={href(toggleId(ids, b.id))}
                    className={cn("inline-flex min-h-9 items-center rounded-full border px-3", on ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink")}
                    aria-label={`${on ? "Remove" : "Add"} ${b.name}`}
                  >
                    {on ? "Remove" : "Add"}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {chosen.length < 2 ? (
        <p role="status" className="text-sm text-ink-muted">Select at least two businesses to compare.</p>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="sr-only">Side-by-side comparison of stored details</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="p-3 font-medium text-ink-muted">Detail</th>
                {chosen.map((b) => (
                  <th key={b.id} scope="col" className="p-3 font-semibold"><Link href={`/business/${b.id}`} className="hover:underline">{b.name}</Link></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className={cn("border-b border-line", r.differs && "bg-midnight-800/60")}>
                  <th scope="row" className="p-3 font-normal text-ink-muted">{r.label}{r.differs && <span className="ml-1 text-xs text-signal-300">(differs)</span>}</th>
                  {r.values.map((v, i) => (
                    <td key={i} className={cn("p-3 align-top", v === "Not available" && "text-ink-faint")}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <p className="rounded-md border border-line-strong p-4 text-sm text-ink-muted">
        This is a factual side-by-side of stored details. There is no score or ranking: &ldquo;Not available&rdquo; means we do not hold that
        information, not that the business lacks it.
      </p>
    </div>
  );
}
