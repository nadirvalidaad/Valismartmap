import { COMPLEMENTS } from "@/features/intelligence/scout";
import type { Ctx } from "@/lib/local/store";
import type { Business, Category, City } from "@/types/domain";

export interface Candidate {
  business: Business;
  city: City;
  /** True when the candidate is in a different country from the home city. */
  crossBorder: boolean;
  /** Plain-language reasons, shown to the user. Each is a hypothesis, not evidence of interest. */
  reasons: string[];
}

export interface SearchInput {
  homeCityId: string;
  /** Category the user is looking for (e.g. suppliers in "industrial"). */
  seekCategory: string;
  /** The user's own category, used only to explain relevance. */
  ownCategory?: string;
  /** Empty = any city other than home. */
  targetCityId?: string;
}

export function findCandidates(input: SearchInput, businesses: Business[], cities: City[], categories: Category[]): Candidate[] {
  const home = cities.find((c) => c.id === input.homeCityId);
  const seekLabel = categories.find((c) => c.slug === input.seekCategory)?.labels.en ?? input.seekCategory;
  const out: Candidate[] = [];
  for (const b of businesses) {
    if (b.categorySlug !== input.seekCategory) continue;
    if (b.cityId === input.homeCityId) continue; // World Link is about other cities
    if (input.targetCityId && b.cityId !== input.targetCityId) continue;
    const city = cities.find((c) => c.id === b.cityId);
    if (!city) continue;
    const reasons = [`Listed under ${seekLabel}, the category you are looking for.`];
    const rule = input.ownCategory ? COMPLEMENTS[input.ownCategory]?.find((r) => r.slug === input.seekCategory) : undefined;
    if (rule) reasons.push(rule.reason);
    if (b.verification !== "verified") reasons.push("Not verified: confirm details before relying on them.");
    out.push({ business: b, city, crossBorder: Boolean(home) && home!.countryCode !== city.countryCode, reasons });
  }
  // Verified first, then by city then name: a stable, explainable order (not a quality score).
  return out.sort(
    (a, b) =>
      Number(b.business.verification === "verified") - Number(a.business.verification === "verified") ||
      a.city.name.localeCompare(b.city.name) ||
      a.business.name.localeCompare(b.business.name),
  );
}

/** Draft text from facts the user supplied. It never invents details about either side. */
export function draftIntroduction(input: { senderName: string; senderBusiness: string; purpose: string; candidate: Candidate }): string {
  const { senderName, senderBusiness, purpose, candidate } = input;
  const who = senderBusiness ? `${senderName} from ${senderBusiness}` : senderName;
  return [
    `Hello ${candidate.business.name} team,`,
    "",
    `I am ${who}. I found your listing in ${candidate.city.name} and I would like to introduce myself.`,
    "",
    purpose.trim(),
    "",
    "If this is of interest, please reply and we can discuss next steps. If not, no problem at all.",
    "",
    `Regards,\n${senderName}`,
  ].join("\n");
}

// ---- opportunity history (device-local) ----
export type OppStatus = "draft" | "approved" | "sent_by_you" | "closed";

export interface Opportunity {
  id: string;
  businessId: string;
  businessName: string;
  cityName: string;
  purpose: string;
  draft: string;
  status: OppStatus;
  createdAt: string;
  updatedAt: string;
}
export interface WorldDb { version: 1; items: Opportunity[] }

export const WORLD_KEY = "vali.worldlink.v1";
export const EMPTY_WORLD: WorldDb = Object.freeze({ version: 1, items: [] }) as WorldDb;

export function parseWorld(raw: string | null): WorldDb {
  if (!raw) return EMPTY_WORLD;
  try {
    const v = JSON.parse(raw) as Partial<WorldDb>;
    return v?.version === 1 && Array.isArray(v.items) ? (v as WorldDb) : EMPTY_WORLD;
  } catch {
    return EMPTY_WORLD;
  }
}
export const serializeWorld = (db: WorldDb) => JSON.stringify(db);

export function saveDraft(db: WorldDb, c: Candidate, purpose: string, draft: string, ctx: Ctx): WorldDb {
  const now = ctx.now();
  const item: Opportunity = {
    id: `opp-${ctx.id()}`, businessId: c.business.id, businessName: c.business.name, cityName: c.city.name,
    purpose, draft, status: "draft", createdAt: now, updatedAt: now,
  };
  return { ...db, items: [item, ...db.items] };
}

/**
 * Approval gate. Moves are explicit user actions and only these are allowed:
 * draft -> approved -> sent_by_you; anything -> closed. The app never sends.
 */
const NEXT: Record<OppStatus, OppStatus[]> = { draft: ["approved", "closed"], approved: ["sent_by_you", "draft", "closed"], sent_by_you: ["closed"], closed: [] };
export function moveStatus(db: WorldDb, id: string, to: OppStatus, ctx: Ctx): WorldDb {
  return {
    ...db,
    items: db.items.map((i) => (i.id === id && NEXT[i.status].includes(to) ? { ...i, status: to, updatedAt: ctx.now() } : i)),
  };
}
export const deleteOpp = (db: WorldDb, id: string): WorldDb => ({ ...db, items: db.items.filter((i) => i.id !== id) });
export const STATUS_LABEL: Record<OppStatus, string> = { draft: "Draft", approved: "Approved by you (not sent)", sent_by_you: "Marked as sent by you", closed: "Closed" };
