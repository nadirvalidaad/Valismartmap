import { describe, expect, it } from "vitest";
import { computeCompleteness } from "@/features/business/completeness";
import { DEMO_BUSINESSES } from "@/data/mock/demo-data";
import type { Business } from "@/types/domain";

describe("computeCompleteness", () => {
  it("scores sparse demo records low and lists what is missing", () => {
    const c = computeCompleteness(DEMO_BUSINESSES[0]);
    expect(c.percent).toBeLessThan(50);
    expect(c.items.find((i) => i.key === "phone")?.present).toBe(false);
    expect(c.items.find((i) => i.key === "owner")?.present).toBe(false);
  });

  it("reaches 100 only when every field is present", () => {
    const full: Business = {
      ...DEMO_BUSINESSES[0],
      location: { lat: 1, lng: 2 },
      phone: "+910000000000",
      website: "https://example.com",
      openingHours: "Mon-Sat 9-6",
      description: "x",
      ownerConfirmed: true,
      provenance: { origin: "verified", source: { name: "s" }, lastCheckedAt: "2026-12-01" },
    };
    expect(computeCompleteness(full).percent).toBe(100);
  });

  it("never counts missing data as present", () => {
    const c = computeCompleteness({ ...DEMO_BUSINESSES[0], ownerConfirmed: undefined });
    expect(c.items.find((i) => i.key === "owner")?.present).toBe(false);
  });
});
