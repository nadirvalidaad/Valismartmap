import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import { Badge, OriginBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getRepositories } from "@/lib/services";
import { computeCompleteness } from "./completeness";
import { PassportQr } from "./passport-qr";

const NA = <span className="text-ink-faint">Information not yet available</span>;

export async function BusinessDetail({ id }: { id: string }) {
  const repos = getRepositories();
  const business = await repos.businesses.getById(id);
  if (!business) notFound();
  const [city, categories] = await Promise.all([repos.cities.getById(business.cityId), repos.categories.list()]);
  const category = categories.find((c) => c.slug === business.categorySlug);
  const genome = computeCompleteness(business);
  const { provenance: p } = business;
  const isDemo = p.origin === "demo";

  const rows: Array<[string, React.ReactNode]> = [
    ["Category", category?.labels.en ?? NA],
    ["City", city ? `${city.name}, ${city.region}` : NA],
    ["Locality", business.locality ?? NA],
    ["Phone", business.phone ?? NA],
    ["Website", business.website ?? NA],
    ["Opening hours", business.openingHours ?? NA],
  ];

  return (
    <article className="mx-auto max-w-3xl pt-4">
      <Link href="/discover" className="text-sm text-ink-muted hover:text-ink">← Back to Discover</Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <OriginBadge origin={p.origin} />
        <Badge>{business.verification === "verified" ? "Verified" : business.verification === "pending" ? "Verification pending" : "Unverified"}</Badge>
        {business.ownerConfirmed ? <Badge tone="signal">Owner confirmed</Badge> : <Badge>Not owner-confirmed</Badge>}
      </div>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{business.name}</h1>
      {isDemo && (
        <p className="mt-3 rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          This is a fictional demo record. It does not describe a real business.
        </p>
      )}

      <Card className="mt-6">
        <h2 className="text-sm font-semibold">Details</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-ink-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="mt-4">
        <h2 className="text-sm font-semibold">Source and freshness</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
          <dt className="text-ink-muted">Source</dt>
          <dd>{p.source ? (p.source.url ? <a className="text-signal-400 underline" href={p.source.url} rel="noopener noreferrer">{p.source.name}</a> : p.source.name) : NA}</dd>
          {p.source?.attribution && (<><dt className="text-ink-muted">Attribution</dt><dd>{p.source.attribution}</dd></>)}
          <dt className="text-ink-muted">Last checked</dt>
          <dd>{p.lastCheckedAt ?? <span className="text-ink-faint">Not checked yet</span>}</dd>
        </dl>
      </Card>

      <Card className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold">Business Genome: profile completeness</h2>
          <p className="text-sm tabular-nums text-ink-muted">{genome.percent}%</p>
        </div>
        <div role="progressbar" aria-valuenow={genome.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness" className="mt-3 h-2 overflow-hidden rounded-full bg-midnight-700">
          <div className="h-full rounded-full bg-signal-400" style={{ width: `${genome.percent}%` }} />
        </div>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {genome.items.map((i) => (
            <li key={i.key} className="flex items-center gap-2">
              {i.present ? <CheckCircle2 size={16} aria-hidden="true" className="text-success-400" /> : <Circle size={16} aria-hidden="true" className="text-ink-faint" />}
              <span className={i.present ? "" : "text-ink-muted"}>{i.label}</span>
              <span className="sr-only">{i.present ? "present" : "missing"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-faint">Counts which profile fields exist. It says nothing about business quality or performance.</p>
      </Card>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <PassportQr businessId={business.id} isDemo={isDemo} />
        <Card>
          <h2 className="text-sm font-semibold">Own this business?</h2>
          <p className="mt-2 text-sm text-ink-muted">Claiming needs sign-in and verification, which are not built yet.</p>
          <Button variant="secondary" disabled className="mt-4">Claim — coming soon</Button>
        </Card>
      </div>
    </article>
  );
}
