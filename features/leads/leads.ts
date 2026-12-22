import type { Ctx } from "@/lib/local/store";
import type { Business, Category, City } from "@/types/domain";

export interface LeadCriteria {
  cityId?: string;
  categorySlug?: string;
  keyword?: string;
  verifiedOnly?: boolean;
  /** Only keep records that have a public phone or website in our data. */
  hasPublicContact?: boolean;
}

export interface Lead {
  business: Business;
  cityName: string;
  categoryLabel: string;
  /** Every criterion this record satisfied, in plain words. This is the whole explanation. */
  reasons: string[];
  /** Public contact fields that exist in the record. Never guessed or enriched. */
  contact: { phone?: string; website?: string };
}

export function findLeads(c: LeadCriteria, businesses: Business[], cities: City[], categories: Category[]): Lead[] {
  const kw = c.keyword?.trim().toLowerCase();
  const out: Lead[] = [];
  for (const b of businesses) {
    const reasons: string[] = [];
    const cityName = cities.find((x) => x.id === b.cityId)?.name ?? "Unknown city";
    const categoryLabel = categories.find((x) => x.slug === b.categorySlug)?.labels.en ?? b.categorySlug;
    if (c.cityId) { if (b.cityId !== c.cityId) continue; reasons.push(`In ${cityName}.`); }
    if (c.categorySlug) { if (b.categorySlug !== c.categorySlug) continue; reasons.push(`Category is ${categoryLabel}.`); }
    if (kw) {
      const hay = [b.name, b.description, b.locality].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(kw)) continue;
      reasons.push(`Name, locality or description contains "${c.keyword!.trim()}".`);
    }
    if (c.verifiedOnly) { if (b.verification !== "verified") continue; reasons.push("Verified."); }
    if (c.hasPublicContact) { if (!b.phone && !b.website) continue; reasons.push("Has a public phone or website in our records."); }
    if (reasons.length === 0) reasons.push("No filters set: listed because it is in our records.");
    out.push({ business: b, cityName, categoryLabel, reasons, contact: { phone: b.phone, website: b.website } });
  }
  return out.sort((a, b) => a.cityName.localeCompare(b.cityName) || a.business.name.localeCompare(b.business.name));
}

// ---- saved lead lists (device-local) ----
export interface SavedLead {
  businessId: string;
  name: string;
  cityName: string;
  categoryLabel: string;
  phone?: string;
  website?: string;
  reasons: string[];
  note: string;
  addedAt: string;
}
export interface LeadList { id: string; name: string; createdAt: string; leads: SavedLead[] }
export interface LeadsDb { version: 1; lists: LeadList[] }

export const LEADS_KEY = "vali.leads.v1";
export const EMPTY_LEADS: LeadsDb = Object.freeze({ version: 1, lists: [] }) as LeadsDb;

export function parseLeads(raw: string | null): LeadsDb {
  if (!raw) return EMPTY_LEADS;
  try {
    const v = JSON.parse(raw) as Partial<LeadsDb>;
    return v?.version === 1 && Array.isArray(v.lists) ? (v as LeadsDb) : EMPTY_LEADS;
  } catch {
    return EMPTY_LEADS;
  }
}
export const serializeLeads = (db: LeadsDb) => JSON.stringify(db);

export function createList(db: LeadsDb, name: string, ctx: Ctx): LeadsDb {
  const n = name.trim();
  if (n.length < 2) return db;
  return { ...db, lists: [...db.lists, { id: `list-${ctx.id()}`, name: n.slice(0, 80), createdAt: ctx.now(), leads: [] }] };
}
export const deleteList = (db: LeadsDb, id: string): LeadsDb => ({ ...db, lists: db.lists.filter((l) => l.id !== id) });

/** Adding the same business twice to one list is a no-op. */
export function addLead(db: LeadsDb, listId: string, lead: Lead, ctx: Ctx): LeadsDb {
  return {
    ...db,
    lists: db.lists.map((l) =>
      l.id !== listId || l.leads.some((x) => x.businessId === lead.business.id)
        ? l
        : {
            ...l,
            leads: [...l.leads, {
              businessId: lead.business.id, name: lead.business.name, cityName: lead.cityName, categoryLabel: lead.categoryLabel,
              phone: lead.contact.phone, website: lead.contact.website, reasons: lead.reasons, note: "", addedAt: ctx.now(),
            }],
          },
    ),
  };
}
export const removeLead = (db: LeadsDb, listId: string, businessId: string): LeadsDb => ({
  ...db, lists: db.lists.map((l) => (l.id === listId ? { ...l, leads: l.leads.filter((x) => x.businessId !== businessId) } : l)),
});
export const setNote = (db: LeadsDb, listId: string, businessId: string, note: string): LeadsDb => ({
  ...db, lists: db.lists.map((l) => (l.id === listId ? { ...l, leads: l.leads.map((x) => (x.businessId === businessId ? { ...x, note: note.slice(0, 500) } : x)) } : l)),
});

// ---- export ----
function cell(v: string | undefined): string {
  let s = v ?? "";
  // Neutralise spreadsheet formula injection from stored text.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
/** CSV of the user's own saved list. Contains only fields already in the records plus their notes. */
export function listToCsv(list: LeadList): string {
  const header = ["Name", "City", "Category", "Phone", "Website", "Why listed", "Your note"];
  const rows = list.leads.map((l) => [l.name, l.cityName, l.categoryLabel, l.phone, l.website, l.reasons.join(" "), l.note].map(cell).join(","));
  return [header.join(","), ...rows].join("\n");
}
