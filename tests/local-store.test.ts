import { describe, expect, it } from "vitest";
import { EMPTY_DB, addBusiness, addClaim, parseDb, removeBusiness, serializeDb, updateBusinessDetails } from "@/lib/local/store";
import { claimSchema, newBusinessSchema, businessDetailsSchema } from "@/features/business/schema";
import { computeCompleteness } from "@/features/business/completeness";

let n = 0;
const ctx = { id: () => `id${++n}`, now: () => "2026-12-20T00:00:00.000Z" };
const input = newBusinessSchema.parse({ name: " My Shop ", categorySlug: "education", cityId: "demo-city-meerut", phone: "", website: "" });

describe("local demo store", () => {
  it("adds an unverified, user-submitted, owner-unconfirmed business", () => {
    const { db, business } = addBusiness(EMPTY_DB, input, ctx);
    expect(db.businesses).toHaveLength(1);
    expect(business.name).toBe("My Shop");
    expect(business.verification).toBe("unverified");
    expect(business.ownerConfirmed).toBe(false);
    expect(business.provenance.origin).toBe("user_submitted");
    expect(EMPTY_DB.businesses).toHaveLength(0);
  });

  it("updates details, raising completeness only for fields actually provided", () => {
    const { db, business } = addBusiness(EMPTY_DB, input, ctx);
    const before = computeCompleteness(business).percent;
    const details = businessDetailsSchema.parse({ phone: "+91 98765 43210", website: "https://example.com", openingHours: "Mon-Sat 9-6", description: "" });
    const updated = updateBusinessDetails(db, business.id, details);
    expect(computeCompleteness(updated.businesses[0]).percent).toBeGreaterThan(before);
    expect(updated.businesses[0].description).toBeUndefined();
  });

  it("removes a business together with its claims", () => {
    const { db, business } = addBusiness(EMPTY_DB, input, ctx);
    const withClaim = addClaim(db, business.id, business.name, claimSchema.parse({ claimantName: "Asha", contact: "asha@example.com" }), ctx);
    expect(withClaim.claims[0].status).toBe("saved_locally");
    const removed = removeBusiness(withClaim, business.id);
    expect(removed.businesses).toHaveLength(0);
    expect(removed.claims).toHaveLength(0);
  });

  it("round-trips through JSON and survives corrupt storage", () => {
    const { db } = addBusiness(EMPTY_DB, input, ctx);
    expect(parseDb(serializeDb(db)).businesses).toHaveLength(1);
    for (const bad of [null, "", "{", '{"version":2}', '{"version":1,"businesses":1,"claims":[]}']) {
      expect(parseDb(bad)).toBe(EMPTY_DB);
    }
  });
});

describe("validation", () => {
  it("rejects missing name, category or city", () => {
    const r = newBusinessSchema.safeParse({ name: " ", categorySlug: "", cityId: "" });
    expect(r.success).toBe(false);
  });

  it("rejects bad phone and non-http websites", () => {
    expect(businessDetailsSchema.safeParse({ phone: "abc" }).success).toBe(false);
    expect(businessDetailsSchema.safeParse({ website: "javascript:alert(1)" }).success).toBe(false);
    expect(businessDetailsSchema.safeParse({ website: "example.com" }).success).toBe(false);
    expect(businessDetailsSchema.safeParse({ phone: "+91 98765 43210", website: "https://example.com" }).success).toBe(true);
  });

  it("requires a name and a contact for claims", () => {
    expect(claimSchema.safeParse({ claimantName: "A", contact: "x" }).success).toBe(false);
  });
});
