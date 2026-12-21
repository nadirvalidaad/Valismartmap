import { describe, expect, it } from "vitest";
import { analyzePresence, prioritizedActions } from "@/features/intelligence/presence";
import { COMPLEMENTS, draftIntro, findOpportunities, MAX_OPPORTUNITIES } from "@/features/intelligence/scout";
import { CATEGORIES, DEMO_BUSINESSES } from "@/data/mock/demo-data";
import type { Business } from "@/types/domain";

const now = new Date("2026-12-21T00:00:00Z");
const base = DEMO_BUSINESSES[0];
const full: Business = {
  ...base, phone: "+910000000000", website: "https://example.com", openingHours: "Mon-Sat 9-6",
  description: "Traditional sweets and snacks made fresh every morning.", locality: "Sample", location: { lat: 1, lng: 2 }, ownerConfirmed: true,
  provenance: { origin: "verified", lastCheckedAt: "2026-12-01" },
};

describe("Digital Presence Scanner", () => {
  it("flags missing fields on a sparse record and never invents data", () => {
    const r = analyzePresence(base, now);
    const by = Object.fromEntries(r.checks.map((c) => [c.key, c.status]));
    expect(by).toMatchObject({ website: "missing", phone: "missing", hours: "missing", description: "missing", owner: "attention", freshness: "attention" });
  });

  it("passes a complete, fresh, confirmed record with no actions", () => {
    const r = analyzePresence(full, now);
    expect(r.counts).toEqual({ ok: r.checks.length, missing: 0, attention: 0 });
    expect(prioritizedActions(r)).toEqual([]);
  });

  it("flags non-https websites, short descriptions and stale checks", () => {
    const r = analyzePresence({ ...full, website: "http://example.com", description: "Sweets.", provenance: { origin: "verified", lastCheckedAt: "2025-01-01" } }, now);
    const by = Object.fromEntries(r.checks.map((c) => [c.key, c.status]));
    expect(by).toMatchObject({ website: "attention", description: "attention", freshness: "attention" });
  });

  it("flags a half-recorded location", () => {
    const r = analyzePresence({ ...full, location: undefined }, now);
    expect(r.checks.find((c) => c.key === "location")?.status).toBe("attention");
  });

  it("orders actions with missing information before attention items", () => {
    const actions = prioritizedActions(analyzePresence(base, now));
    const firstAttention = actions.findIndex((a) => a.status === "attention");
    const lastMissing = actions.map((a) => a.status).lastIndexOf("missing");
    expect(lastMissing).toBeLessThan(firstAttention);
  });
});

describe("Opportunity Scout", () => {
  const slugs = new Set(CATEGORIES.map((c) => c.slug));
  it("only references categories that exist in the taxonomy", () => {
    for (const [from, rules] of Object.entries(COMPLEMENTS)) {
      expect(slugs.has(from)).toBe(true);
      for (const r of rules) {
        expect(slugs.has(r.slug)).toBe(true);
        expect(r.reason.length).toBeGreaterThan(10);
      }
    }
  });

  it("finds complementary categories with a reason, excluding the business itself", () => {
    const tech = DEMO_BUSINESSES.find((b) => b.categorySlug === "technology")!;
    const edu = DEMO_BUSINESSES.find((b) => b.categorySlug === "education")!;
    const found = findOpportunities(edu, DEMO_BUSINESSES);
    expect(found.map((o) => o.business.id)).toContain(tech.id);
    expect(found.every((o) => o.business.id !== edu.id && o.reason)).toBe(true);
  });

  it("can be limited to the same city and ranks same-city first", () => {
    const edu = DEMO_BUSINESSES.find((b) => b.categorySlug === "education")!; // Meerut; technology demo is in Singapore
    expect(findOpportunities(edu, DEMO_BUSINESSES, { sameCityOnly: true })).toEqual([]);
    const auto = DEMO_BUSINESSES.find((b) => b.categorySlug === "automobile")!;
    const extra: Business = { ...DEMO_BUSINESSES[3], id: "x", categorySlug: "finance", cityId: "demo-city-delhi" };
    const sameCity: Business = { ...extra, id: "y", cityId: auto.cityId };
    const ranked = findOpportunities(auto, [extra, sameCity]);
    expect(ranked[0].business.id).toBe("y");
  });

  it("returns nothing for a category with no rules or no candidates", () => {
    expect(findOpportunities({ ...base, categorySlug: "other" }, DEMO_BUSINESSES)).toEqual([]);
  });

  it("lists each candidate once and caps results", () => {
    const many: Business[] = Array.from({ length: 30 }, (_, i) => ({ ...base, id: `m${i}`, categorySlug: "agriculture" }));
    const found = findOpportunities({ ...base, id: "t", categorySlug: "food-dining" }, many);
    expect(found).toHaveLength(MAX_OPPORTUNITIES);
    expect(new Set(found.map((f) => f.business.id)).size).toBe(found.length);
  });

  it("drafts an intro from known facts only, with no contact details and no claim of agreement", () => {
    const text = draftIntro({ senderBusiness: "My Sweets", senderCategory: "Food & dining", senderCity: "Meerut", targetBusiness: "Agro Co", targetCategory: "Agriculture", reason: "Food businesses often source ingredients from agricultural suppliers." });
    expect(text).toContain("My Sweets");
    expect(text).toContain("Would you be open");
    expect(text).not.toMatch(/\d{6,}|@/);
    expect(text).not.toMatch(/agreed|partnership confirmed/i);
  });
});
