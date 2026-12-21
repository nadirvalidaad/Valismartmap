import { computeCompleteness } from "@/features/business/completeness";
import type { Business, Category, City } from "@/types/domain";

export const MAX_COMPARE = 3;
export const NOT_AVAILABLE = "Not available";

export function parseIds(raw: string | undefined, validIds?: Set<string>): string[] {
  if (!raw) return [];
  const out: string[] = [];
  for (const id of raw.split(",").map((s) => s.trim())) {
    if (!id || out.includes(id)) continue;
    if (validIds && !validIds.has(id)) continue;
    out.push(id);
    if (out.length === MAX_COMPARE) break;
  }
  return out;
}

/** Add the id if absent (and there is room), remove it if present. */
export function toggleId(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return ids.length >= MAX_COMPARE ? ids : [...ids, id];
}

export interface CompareRow {
  label: string;
  values: string[];
  /** True when the businesses have different values (including one missing). */
  differs: boolean;
}

const ORIGIN_LABEL: Record<string, string> = {
  demo: "Demo sample",
  verified: "Verified source",
  user_submitted: "User submitted",
  estimate: "Estimate",
  ai_generated: "AI generated",
};

/**
 * Factual side-by-side of stored fields only. There is deliberately no score,
 * ranking or "winner": missing data means "not available", not "worse".
 */
export function buildComparison(businesses: Business[], cities: City[], categories: Category[]): CompareRow[] {
  const cityName = (b: Business) => cities.find((c) => c.id === b.cityId)?.name;
  const catName = (b: Business) => categories.find((c) => c.slug === b.categorySlug)?.labels.en ?? b.categorySlug;
  const fields: [string, (b: Business) => string | undefined][] = [
    ["Category", catName],
    ["City", cityName],
    ["Locality", (b) => b.locality],
    ["Phone", (b) => b.phone],
    ["Website", (b) => b.website],
    ["Opening hours", (b) => b.openingHours],
    ["Description", (b) => b.description],
    ["Verification", (b) => b.verification[0].toUpperCase() + b.verification.slice(1)],
    ["Owner confirmed", (b) => (b.ownerConfirmed ? "Yes" : "No")],
    ["Data origin", (b) => ORIGIN_LABEL[b.provenance.origin] ?? b.provenance.origin],
    ["Last checked", (b) => b.provenance.lastCheckedAt],
    ["Profile completeness", (b) => `${computeCompleteness(b).percent}%`],
  ];
  return fields.map(([label, get]) => {
    const values = businesses.map((b) => get(b) || NOT_AVAILABLE);
    return { label, values, differs: new Set(values).size > 1 };
  });
}
