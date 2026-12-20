import type { Business } from "@/types/domain";
import type { BusinessDetailsInput, ClaimInput, NewBusinessInput } from "@/features/business/schema";

/**
 * Device-local demo store. Until Supabase is connected, user-created records
 * live in this browser's localStorage only. Nothing is sent to any server and
 * nothing is shared with other users or devices.
 */
export interface ClaimRequest {
  id: string;
  businessId: string;
  businessName: string;
  claimantName: string;
  contact: string;
  note?: string;
  createdAt: string;
  /** Demo claims are never reviewed by anyone. */
  status: "saved_locally";
}

export interface LocalDb {
  version: 1;
  businesses: Business[];
  claims: ClaimRequest[];
}

export const STORAGE_KEY = "vali.demo.v1";
export const EMPTY_DB: LocalDb = Object.freeze({ version: 1, businesses: [], claims: [] }) as LocalDb;

export function parseDb(raw: string | null): LocalDb {
  if (!raw) return EMPTY_DB;
  try {
    const v = JSON.parse(raw) as Partial<LocalDb>;
    if (v?.version !== 1 || !Array.isArray(v.businesses) || !Array.isArray(v.claims)) return EMPTY_DB;
    return { version: 1, businesses: v.businesses, claims: v.claims };
  } catch {
    return EMPTY_DB;
  }
}

export const serializeDb = (db: LocalDb) => JSON.stringify(db);

export interface Ctx {
  id: () => string;
  now: () => string;
}

export function addBusiness(db: LocalDb, input: NewBusinessInput, ctx: Ctx): { db: LocalDb; business: Business } {
  const business: Business = {
    id: `local-${ctx.id()}`,
    name: input.name,
    categorySlug: input.categorySlug,
    cityId: input.cityId,
    locality: input.locality,
    phone: input.phone,
    website: input.website,
    openingHours: input.openingHours,
    description: input.description,
    verification: "unverified",
    ownerConfirmed: false,
    provenance: { origin: "user_submitted" },
  };
  return { db: { ...db, businesses: [business, ...db.businesses] }, business };
}

export function updateBusinessDetails(db: LocalDb, id: string, input: BusinessDetailsInput): LocalDb {
  return {
    ...db,
    businesses: db.businesses.map((b) =>
      b.id === id
        ? { ...b, phone: input.phone, website: input.website, openingHours: input.openingHours, description: input.description }
        : b,
    ),
  };
}

export function removeBusiness(db: LocalDb, id: string): LocalDb {
  return {
    ...db,
    businesses: db.businesses.filter((b) => b.id !== id),
    claims: db.claims.filter((c) => c.businessId !== id),
  };
}

export function addClaim(db: LocalDb, businessId: string, businessName: string, input: ClaimInput, ctx: Ctx): LocalDb {
  const claim: ClaimRequest = {
    id: `claim-${ctx.id()}`,
    businessId,
    businessName,
    claimantName: input.claimantName,
    contact: input.contact,
    note: input.note,
    createdAt: ctx.now(),
    status: "saved_locally",
  };
  return { ...db, claims: [claim, ...db.claims] };
}
