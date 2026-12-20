import type { Business } from "@/types/domain";

export interface CompletenessItem {
  key: string;
  label: string;
  present: boolean;
}

export interface Completeness {
  items: CompletenessItem[];
  percent: number;
}

/**
 * Business Genome v0: profile completeness computed only from fields that
 * actually exist on the record. It says nothing about business performance.
 */
export function computeCompleteness(b: Business): Completeness {
  const items: CompletenessItem[] = [
    { key: "name", label: "Business name", present: Boolean(b.name) },
    { key: "category", label: "Category", present: Boolean(b.categorySlug) },
    { key: "city", label: "City", present: Boolean(b.cityId) },
    { key: "locality", label: "Locality", present: Boolean(b.locality) },
    { key: "location", label: "Map location", present: Boolean(b.location) },
    { key: "phone", label: "Public phone", present: Boolean(b.phone) },
    { key: "website", label: "Website", present: Boolean(b.website) },
    { key: "hours", label: "Opening hours", present: Boolean(b.openingHours) },
    { key: "description", label: "Description", present: Boolean(b.description) },
    { key: "source", label: "Source recorded", present: Boolean(b.provenance.source) },
    { key: "checked", label: "Last-checked date", present: Boolean(b.provenance.lastCheckedAt) },
    { key: "owner", label: "Owner confirmed", present: b.ownerConfirmed === true },
  ];
  const present = items.filter((i) => i.present).length;
  return { items, percent: Math.round((present / items.length) * 100) };
}
