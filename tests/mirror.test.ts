import { describe, expect, it } from "vitest";
import { computeCityCoverage, confidenceFor, explainCategory } from "@/features/mirror/coverage";
import type { Business, Category } from "@/types/domain";

const cats: Category[] = [
  { slug: "food", labels: { en: "Food" } },
  { slug: "edu", labels: { en: "Education" } },
  { slug: "auto", labels: { en: "Auto" } },
];
function biz(id: string, cityId: string, categorySlug: string, extra: Partial<Business> = {}): Business {
  return { id, name: id, categorySlug, cityId, verification: "unverified", provenance: { origin: "demo" }, ...extra };
}
const data: Business[] = [
  biz("a", "c1", "food", { locality: "North" }),
  biz("b", "c1", "food", { locality: "South", verification: "verified", provenance: { origin: "verified", lastCheckedAt: "2026-01-05" } }),
  biz("c", "c1", "edu", { locality: "North", provenance: { origin: "demo", lastCheckedAt: "2026-03-01" } }),
  biz("d", "c2", "auto"),
  biz("e", "c1", "legacy"),
];

describe("mirror coverage", () => {
  it("confidence thresholds", () => {
    expect(confidenceFor(0)).toBe("No data");
    expect(confidenceFor(9)).toBe("Very limited");
    expect(confidenceFor(10)).toBe("Limited");
    expect(confidenceFor(50)).toBe("Moderate");
  });
  it("counts only the city's records and finds gaps", () => {
    const c = computeCityCoverage({ id: "c1", name: "One" }, data, cats);
    expect(c.recordCount).toBe(4);
    expect(c.byCategory.map((x) => x.slug)).toEqual(["food", "edu", "legacy"]);
    expect(c.gaps.map((x) => x.slug)).toEqual(["auto"]);
    expect(c.byLocality).toEqual([{ locality: "North", count: 2 }, { locality: "South", count: 1 }]);
    expect(c.byVerification).toEqual({ unverified: 3, pending: 0, verified: 1 });
    expect(c.freshness).toEqual({ checked: 2, neverChecked: 2, oldest: "2026-01-05", newest: "2026-03-01" });
    expect(c.demoShare).toBe(0.75);
  });
  it("empty city", () => {
    const c = computeCityCoverage({ id: "zz", name: "Z" }, data, cats);
    expect(c.recordCount).toBe(0);
    expect(c.confidence).toBe("No data");
    expect(c.gaps).toHaveLength(3);
    expect(explainCategory(c, data, "food", "Food")[0]).toMatch(/No records/);
  });
  it("explanations carry caveats and never claim absence", () => {
    const c = computeCityCoverage({ id: "c1", name: "One" }, data, cats);
    const gap = explainCategory(c, data, "auto", "Auto").join(" ");
    expect(gap).toMatch(/not found in checked sources/);
    expect(gap).toMatch(/does not mean/);
    const has = explainCategory(c, data, "edu", "Education").join(" ");
    expect(has).toMatch(/No Education record in: South/);
    expect(has).toMatch(/demo samples/);
  });
});
