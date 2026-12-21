import { describe, expect, it } from "vitest";
import { buildComparison, parseIds, toggleId } from "@/features/business/compare";
import type { Business } from "@/types/domain";

const b = (id: string, extra: Partial<Business> = {}): Business => ({
  id, name: id, categorySlug: "food", cityId: "c1", verification: "unverified", provenance: { origin: "demo" }, ...extra,
});

describe("compare", () => {
  it("parses ids: dedupes, drops unknown, caps at 3", () => {
    expect(parseIds("a,a,b,zz,c,d", new Set(["a", "b", "c", "d"]))).toEqual(["a", "b", "zz", "c"].filter((x) => x !== "zz").slice(0, 3));
    expect(parseIds(undefined)).toEqual([]);
    expect(parseIds("a,b,c,d")).toEqual(["a", "b", "c"]);
  });
  it("toggle adds, removes, and refuses a 4th", () => {
    expect(toggleId(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleId(["a", "b"], "a")).toEqual(["b"]);
    expect(toggleId(["a", "b", "c"], "d")).toEqual(["a", "b", "c"]);
  });
  it("marks missing as Not available and flags differences, with no ranking", () => {
    const rows = buildComparison(
      [b("x", { phone: "123" }), b("y")],
      [{ id: "c1", name: "One", region: "R", countryCode: "IN", timeZone: "Asia/Kolkata", provenance: { origin: "demo" } }],
      [{ slug: "food", labels: { en: "Food" } }],
    );
    const phone = rows.find((r) => r.label === "Phone")!;
    expect(phone.values).toEqual(["123", "Not available"]);
    expect(phone.differs).toBe(true);
    expect(rows.find((r) => r.label === "City")!.differs).toBe(false);
    expect(rows.some((r) => /score|rank|best|winner/i.test(r.label))).toBe(false);
  });
});
