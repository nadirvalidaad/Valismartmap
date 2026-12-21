import type { Business, Category, City, DataOrigin, VerificationStatus } from "@/types/domain";

export type ConfidenceLabel = "No data" | "Very limited" | "Limited" | "Moderate";

export interface CategoryCount {
  slug: string;
  label: string;
  count: number;
}

export interface CityCoverage {
  cityId: string;
  cityName: string;
  recordCount: number;
  byCategory: CategoryCount[];
  byLocality: { locality: string; count: number }[];
  byOrigin: Partial<Record<DataOrigin, number>>;
  byVerification: Record<VerificationStatus, number>;
  freshness: { checked: number; neverChecked: number; oldest?: string; newest?: string };
  /** Categories with zero records in the checked data. NOT proof the service is absent. */
  gaps: CategoryCount[];
  /** Heuristic label based only on record count. It is not a statistical measure. */
  confidence: ConfidenceLabel;
  /** Share of records that are demo samples (0..1). */
  demoShare: number;
}

export function confidenceFor(recordCount: number): ConfidenceLabel {
  if (recordCount <= 0) return "No data";
  if (recordCount < 10) return "Very limited";
  if (recordCount < 50) return "Limited";
  return "Moderate";
}

export function computeCityCoverage(city: Pick<City, "id" | "name">, businesses: Business[], categories: Category[]): CityCoverage {
  const records = businesses.filter((b) => b.cityId === city.id);
  const catCounts = new Map<string, number>();
  const locCounts = new Map<string, number>();
  const byOrigin: Partial<Record<DataOrigin, number>> = {};
  const byVerification: Record<VerificationStatus, number> = { unverified: 0, pending: 0, verified: 0 };
  const dates: string[] = [];
  let neverChecked = 0;

  for (const b of records) {
    catCounts.set(b.categorySlug, (catCounts.get(b.categorySlug) ?? 0) + 1);
    const loc = b.locality?.trim();
    if (loc) locCounts.set(loc, (locCounts.get(loc) ?? 0) + 1);
    byOrigin[b.provenance.origin] = (byOrigin[b.provenance.origin] ?? 0) + 1;
    byVerification[b.verification] += 1;
    if (b.provenance.lastCheckedAt) dates.push(b.provenance.lastCheckedAt);
    else neverChecked += 1;
  }

  const all: CategoryCount[] = categories.map((c) => ({ slug: c.slug, label: c.labels.en, count: catCounts.get(c.slug) ?? 0 }));
  // Records whose category is not in the category list are still counted, never dropped.
  for (const [slug, count] of catCounts) {
    if (!categories.some((c) => c.slug === slug)) all.push({ slug, label: slug, count });
  }
  const byCategory = all.filter((c) => c.count > 0).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  const gaps = all.filter((c) => c.count === 0).sort((a, b) => a.label.localeCompare(b.label));
  const sortedDates = [...dates].sort();

  return {
    cityId: city.id,
    cityName: city.name,
    recordCount: records.length,
    byCategory,
    byLocality: [...locCounts].map(([locality, count]) => ({ locality, count })).sort((a, b) => b.count - a.count || a.locality.localeCompare(b.locality)),
    byOrigin,
    byVerification,
    freshness: { checked: dates.length, neverChecked, oldest: sortedDates[0], newest: sortedDates[sortedDates.length - 1] },
    gaps,
    confidence: confidenceFor(records.length),
    demoShare: records.length ? (byOrigin.demo ?? 0) / records.length : 0,
  };
}

/** Rule-based (not AI) explanation of one category's coverage in a city. */
export function explainCategory(coverage: CityCoverage, businesses: Business[], categorySlug: string, categoryLabel: string): string[] {
  const inCity = businesses.filter((b) => b.cityId === coverage.cityId);
  const matches = inCity.filter((b) => b.categorySlug === categorySlug);
  const out: string[] = [];

  if (coverage.recordCount === 0) {
    return [`No records for ${coverage.cityName} are available yet, so nothing can be said about ${categoryLabel}.`];
  }
  if (matches.length === 0) {
    out.push(`${categoryLabel}: not found in checked sources for ${coverage.cityName} (${coverage.recordCount} records checked).`);
    out.push("This does not mean such businesses do not exist. It only means none are in the data we hold.");
  } else {
    out.push(`${categoryLabel}: ${matches.length} of ${coverage.recordCount} records in ${coverage.cityName}.`);
    const localities = new Set(matches.map((b) => b.locality?.trim()).filter(Boolean) as string[]);
    const allLocalities = new Set(inCity.map((b) => b.locality?.trim()).filter(Boolean) as string[]);
    const missing = [...allLocalities].filter((l) => !localities.has(l)).sort();
    if (missing.length) out.push(`No ${categoryLabel} record in: ${missing.join(", ")} (localities that appear in other records).`);
    const verified = matches.filter((b) => b.verification === "verified").length;
    out.push(`${verified} of ${matches.length} are verified.`);
  }
  if (coverage.demoShare > 0) {
    out.push(`${Math.round(coverage.demoShare * 100)}% of this city's records are fictional demo samples.`);
  }
  if (coverage.freshness.neverChecked > 0) {
    out.push(`${coverage.freshness.neverChecked} record(s) have never been checked against a source.`);
  }
  return out;
}
