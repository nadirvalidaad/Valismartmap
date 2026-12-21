import type { Ctx } from "@/lib/local/store";

export interface Provider {
  id: string;
  name: string;
  cityId: string;
  categorySlug: string;
  services: string[];
  summary: string;
}

/** Demo requests are only ever saved on this device. Nobody receives them. */
export interface QuoteRequest {
  id: string;
  providerId: string;
  providerName: string;
  title: string;
  details: string;
  /** Optional budget in the user's own words, e.g. "around 2000 INR". */
  budget?: string;
  createdAt: string;
  status: "saved_locally" | "withdrawn";
}

export interface MarketDb {
  version: 1;
  requests: QuoteRequest[];
}

export const MARKET_KEY = "vali.marketplace.v1";
export const EMPTY_MARKET: MarketDb = Object.freeze({ version: 1, requests: [] }) as MarketDb;

export function parseMarket(raw: string | null): MarketDb {
  if (!raw) return EMPTY_MARKET;
  try {
    const v = JSON.parse(raw) as Partial<MarketDb>;
    return v?.version === 1 && Array.isArray(v.requests) ? (v as MarketDb) : EMPTY_MARKET;
  } catch {
    return EMPTY_MARKET;
  }
}
export const serializeMarket = (db: MarketDb) => JSON.stringify(db);

export interface NewQuoteRequest { provider: Provider; title: string; details: string; budget?: string }

export function addRequest(db: MarketDb, input: NewQuoteRequest, ctx: Ctx): MarketDb {
  const r: QuoteRequest = {
    id: `quote-${ctx.id()}`,
    providerId: input.provider.id,
    providerName: input.provider.name,
    title: input.title,
    details: input.details,
    budget: input.budget || undefined,
    createdAt: ctx.now(),
    status: "saved_locally",
  };
  return { ...db, requests: [r, ...db.requests] };
}

export function withdrawRequest(db: MarketDb, id: string): MarketDb {
  return { ...db, requests: db.requests.map((r) => (r.id === id ? { ...r, status: "withdrawn" } : r)) };
}

export function deleteRequest(db: MarketDb, id: string): MarketDb {
  return { ...db, requests: db.requests.filter((r) => r.id !== id) };
}

export function filterProviders(list: Provider[], f: { cityId?: string; categorySlug?: string; query?: string }): Provider[] {
  const q = f.query?.trim().toLowerCase();
  return list.filter(
    (p) =>
      (!f.cityId || p.cityId === f.cityId) &&
      (!f.categorySlug || p.categorySlug === f.categorySlug) &&
      (!q || p.name.toLowerCase().includes(q) || p.services.some((s) => s.toLowerCase().includes(q))),
  );
}
